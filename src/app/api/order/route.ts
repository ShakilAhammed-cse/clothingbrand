import { left } from "@/data/products";
import type { OrderLine } from "@/data/orders";
import { deliveryFee, zones } from "@/data/site";
import { taka } from "@/lib/format";
import { phone, text } from "@/lib/validate";
import { ipOf } from "@/server/auth";
import { canSave, clearHits, hits } from "@/server/db";
import { notifyOwner } from "@/server/notify";
import { allOrders, createOrder, getSettings, liveProducts } from "@/server/shop";

const bad = (error: string, status = 400, more = {}) => Response.json({ error, ...more }, { status });

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return bad("The order could not be read.");

  const name = text(body.name, 80);
  const tel = phone(body.phone);
  const address = text(body.address, 300);
  const note = text(body.note, 300);
  const key = text(body.key, 60);
  if (name.length < 2) return bad("Enter your name.");
  if (!tel) return bad("Enter a Bangladeshi mobile number, like 01712345678.");
  if (address.length < 8) return bad("Enter your full address.");
  const zone = zones.find((z) => z.id === body.zone);
  if (!zone) return bad("Choose a delivery area.");
  if (!/^[\w-]{16,60}$/.test(key)) return bad("The order could not be read.");
  if (!Array.isArray(body.lines) || !body.lines.length || body.lines.length > 40) return bad("Your bag is empty.");
  if (!canSave) { console.error("Order refused: no database is connected"); return bad("The shop cannot take orders online yet. Please contact us.", 503); }

  const once = `once:${key}`;
  try {
    if ((await hits(`order:${ipOf(req)}`, 600)) > 20) return bad("Too many orders in a short time. Please wait a few minutes.", 429);

    // The same order sent twice (double tap, bad connection) is only taken once.
    if ((await hits(once, 3600)) > 1) {
      const first = (await allOrders()).find((o) => o.key === key);
      return first ? Response.json({ id: first.id, total: first.total }) : bad("Your order is still being sent. Wait a moment.", 409);
    }
    /** A refused order may be sent again with the same key. */
    const refuse = async (error: string) => { await clearHits(once); return bad(error, 409, { changed: true }); };

    const [products, settings] = await Promise.all([liveProducts(), getSettings()]);
    const lines: OrderLine[] = [];
    let subtotal = 0;
    for (const l of body.lines) {
      // Prices always come from the shop, never from the browser.
      const p = products.find((x) => x.slug === l?.slug);
      if (!p || !p.sizes.includes(l.size) || !(p.colors as string[]).includes(l.color) || !Number.isInteger(l.qty) || l.qty < 1 || l.qty > 10)
        return refuse("Something in your bag is not in the shop any more. Open your bag and remove it.");
      if (left(p, l.size) < l.qty) return refuse(`${p.name} in size ${l.size} has ${left(p, l.size) || "none"} left. Change it in your bag.`);
      subtotal += p.price * l.qty;
      lines.push({ slug: p.slug, name: p.name, size: l.size, color: l.color, qty: l.qty, price: p.price, counted: p.stock[l.size] !== undefined });
    }
    const fee = deliveryFee(settings, zone.id, subtotal);
    const total = subtotal + fee;
    if (body.total !== total) return refuse("A price or the delivery charge has just changed. Check the new total, then place the order again.");

    const result = await createOrder({ key, name, phone: tel, address, note, zone: zone.id, lines, subtotal, fee, total });
    if ("ranOut" in result) return refuse(`${result.ranOut.name} in size ${result.ranOut.size} has just sold out. Change it in your bag.`);

    const { id } = result.order;
    // The order is already saved, so a Telegram problem must not fail it.
    await notifyOwner([`New order ${id}`, "", ...lines.map((l) => `${l.qty} x ${l.name}, ${l.color}, ${l.size}: ${taka(l.price * l.qty)}`), "",
      `Subtotal: ${taka(subtotal)}`, `Delivery (${zone.label}): ${taka(fee)}`, `To collect: ${taka(total)}`, "", name, tel, address, note && `Note: ${note}`].join("\n").trim());
    return Response.json({ id, total });
  } catch (e) {
    await clearHits(once).catch(() => {});
    console.error("Order failed:", e instanceof Error ? e.message : "unknown");
    return bad("The order did not reach us. Please try again in a moment.", 502);
  }
}
