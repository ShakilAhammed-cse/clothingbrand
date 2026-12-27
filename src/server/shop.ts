import "server-only";
import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { seedProducts, type Product } from "@/data/products";
import { defaultSettings, type Settings } from "@/data/site";
import type { Message, Order, OrderLine, Status } from "@/data/orders";
import * as db from "./db";

type Stored = Omit<Product, "stock">;
const stockKey = (slug: string, size: string) => `${slug}|${size}`;

/** Every page that shows products or shop details is rebuilt on its next visit. */
export const refreshShop = () => revalidatePath("/", "layout");

/** All products, hidden ones too. Newest first. */
export async function allProducts(): Promise<Product[]> {
  const [rows, stock, started] = await Promise.all([db.all<Stored>("products"), db.all<number>("stock"), db.get<boolean>("meta", "started")]);
  const list: Stored[] = started ? Object.values(rows) : seedProducts;
  return list
    .map((p) => ({ ...p, stock: Object.fromEntries(p.sizes.flatMap((s) => { const n = stock[stockKey(p.slug, s)]; return n === undefined ? [] : [[s, Math.max(0, n)]]; })) }))
    .sort((a, b) => b.createdAt - a.createdAt);
}

export const liveProducts = async () => (await allProducts()).filter((p) => p.active);

export async function getSettings(): Promise<Settings> {
  return { ...defaultSettings, ...(await db.get<Partial<Settings>>("meta", "settings")) };
}

export async function saveSettings(s: Settings) {
  await db.put("meta", { settings: s });
  refreshShop();
}

/** Copies the starting products into the database before the first change. */
async function start() {
  if (await db.get<boolean>("meta", "started")) return;
  await db.put("products", Object.fromEntries(seedProducts.map(({ stock: _, ...p }) => [p.slug, p])));
  await db.put("meta", { started: true });
}

/** `stock`: a number sets the count for that size, null stops counting it, a missing size is left as it is. */
export async function saveProduct({ stock, ...p }: Stored & { stock: Record<string, number | null> }) {
  await start();
  const before = await db.get<Stored>("products", p.slug);
  await db.put("products", { [p.slug]: p });
  await db.put("stock", Object.fromEntries(Object.entries(stock).filter(([s, n]) => n !== null && p.sizes.includes(s)).map(([s, n]) => [stockKey(p.slug, s), n])));
  await db.remove("stock", [
    ...Object.entries(stock).filter(([, n]) => n === null).map(([s]) => stockKey(p.slug, s)),
    ...(before?.sizes ?? []).filter((s) => !p.sizes.includes(s)).map((s) => stockKey(p.slug, s)),
  ]);
  await dropImages((before?.images ?? []).filter((i) => !p.images.includes(i)));
  refreshShop();
}

export async function deleteProduct(slug: string) {
  await start();
  const p = await db.get<Stored>("products", slug);
  if (!p) return;
  await db.remove("products", [slug]);
  await db.remove("stock", p.sizes.map((s) => stockKey(slug, s)));
  await dropImages(p.images);
  refreshShop();
}

async function dropImages(paths: string[]) {
  const mine = paths.filter((p) => p.startsWith("/media/"));
  if (!mine.length) return;
  const used = new Set((await allProducts()).flatMap((p) => p.images));
  await Promise.all(mine.filter((p) => !used.has(p)).map((p) => db.removeImage(p.slice(7))));
}

/** Takes the pieces out of stock. Returns the line that ran out, or null when everything was available. */
async function takeStock(lines: OrderLine[]): Promise<OrderLine | null> {
  const taken: OrderLine[] = [];
  for (const l of lines) {
    if (!l.counted) continue;
    taken.push(l);
    if ((await db.add("stock", stockKey(l.slug, l.size), -l.qty)) < 0) {
      await giveBack(taken);
      return l;
    }
  }
  return null;
}

async function giveBack(lines: OrderLine[]) {
  for (const l of lines) if (l.counted) await db.add("stock", stockKey(l.slug, l.size), l.qty);
}

export async function createOrder(input: Omit<Order, "id" | "at" | "status">): Promise<{ order: Order } | { ranOut: OrderLine }> {
  if (!db.canSave) throw new db.NoStorage();
  const ranOut = await takeStock(input.lines);
  if (ranOut) return { ranOut };
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" }).slice(2).replaceAll("-", "");
  try {
    let id: string;
    do { id = `HB-${day}-${randomInt(1000, 10000)}`; } while (await db.get("orders", id));
    const order: Order = { ...input, id, at: Date.now(), status: "new" };
    await db.put("orders", { [id]: order });
    if (input.lines.some((l) => l.counted)) refreshShop();
    return { order };
  } catch (e) {
    await giveBack(input.lines);
    throw e;
  }
}

export const allOrders = async () => Object.values(await db.all<Order>("orders")).sort((a, b) => b.at - a.at);
export const getOrder = (id: string) => db.get<Order>("orders", id);

export async function setStatus(id: string, status: Status): Promise<{ order: Order } | { error: string }> {
  const order = await getOrder(id);
  if (!order) return { error: "This order is not here any more." };
  if (order.status === status) return { order };
  if (order.status === "cancelled") {
    const ranOut = await takeStock(order.lines);
    if (ranOut) return { error: `Not enough ${ranOut.name} in size ${ranOut.size} to open this order again.` };
  }
  const next = { ...order, status };
  await db.put("orders", { [id]: next });
  if (status === "cancelled") await giveBack(order.lines);
  if ((status === "cancelled" || order.status === "cancelled") && order.lines.some((l) => l.counted)) refreshShop();
  return { order: next };
}

export const allMessages = async () => Object.values(await db.all<Message>("messages")).sort((a, b) => b.at - a.at);
