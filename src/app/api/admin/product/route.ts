import { randomBytes } from "node:crypto";
import { colorHex, departments, productTypes, type Color, type Department } from "@/data/products";
import { text } from "@/lib/validate";
import { adminRoute } from "@/server/api";
import { allProducts, deleteProduct, saveProduct } from "@/server/shop";

const list = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string").map((x) => x.trim()).filter(Boolean))] : []);
const money = (v: unknown) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 1_000_000 ? (v as number) : null);

/** Creates a product, or changes it when a slug is given. */
export const POST = adminRoute(async (b) => {
  const products = await allProducts();
  const before = b.slug ? products.find((p) => p.slug === b.slug) : undefined;
  if (b.slug && !before) return "This product was deleted in the meantime.";

  const name = text(b.name, 80);
  const price = money(b.price);
  const oldPrice = b.oldPrice ? money(b.oldPrice) : 0;
  const depts = departments.map((d) => d.id).filter((d) => list(b.departments).includes(d)) as Department[];
  const colors = list(b.colors).filter((c) => Object.hasOwn(colorHex, c)) as Color[];
  const sizes = list(b.sizes).map((s) => s.replaceAll("|", "").slice(0, 12)).filter(Boolean).slice(0, 20);
  const images = list(b.images).filter((i) => /^\/(products|media)\/[\w.-]+$/.test(i)).slice(0, 8);
  if (name.length < 2) return "Write a name.";
  if (!price) return "Write the price in taka, without decimals.";
  if (oldPrice === null || (oldPrice && oldPrice <= price)) return "The old price must be higher than the price.";
  if (!depts.length) return "Choose who it is for.";
  if (!productTypes.includes(b.type as string)) return "Choose a type.";
  if (!sizes.length) return "Add at least one size.";
  if (!colors.length) return "Choose at least one colour.";
  if (!images.length && !before?.garment) return "Add at least one photo.";

  const stock: Record<string, number | null> = {};
  for (const [size, n] of Object.entries((b.stock ?? {}) as Record<string, unknown>)) {
    if (!sizes.includes(size)) continue;
    if (n !== null && (money(n) === null || (n as number) > 99999)) return `The stock for size ${size} must be a whole number.`;
    stock[size] = n as number | null;
  }

  let slug = before?.slug;
  if (!slug) {
    const base = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "piece";
    slug = base === "piece" || products.some((p) => p.slug === base) ? `${base}-${randomBytes(3).toString("hex")}` : base;
  }
  await saveProduct({
    slug, name, price, ...(oldPrice ? { oldPrice } : {}), departments: depts, type: b.type as string, sizes, colors, images, ...(before?.garment ? { garment: before.garment } : {}),
    question: text(b.question, 60), description: text(b.description, 1000), featured: b.featured === true, active: b.active !== false, createdAt: before?.createdAt ?? Date.now(), stock,
  });
  return { slug };
});

export const DELETE = adminRoute(async (b) => { await deleteProduct(text(b.slug, 100)); });
