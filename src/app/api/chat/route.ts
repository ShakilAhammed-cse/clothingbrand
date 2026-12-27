import { left, type Product } from "@/data/products";
import { statusLabel } from "@/data/orders";
import { site, type Settings } from "@/data/site";
import { answer, asksOrder, deliveryText, langOf, orderIdIn, phoneIn } from "@/lib/assistant";
import { taka } from "@/lib/format";
import { parse, type Query } from "@/lib/search";
import { phone, text } from "@/lib/validate";
import { ipOf } from "@/server/auth";
import { hits } from "@/server/db";
import { getSettings, liveProducts } from "@/server/shop";
import { track } from "@/server/track";

type Turn = { from: "me" | "shop"; text: string };
const hidePhones = (s: string) => s.replace(/(?:\+?88)?[\s-]?01[3-9](?:[\s-]?\d){8}/g, "[phone]");

async function geminiReply(message: string, history: Turn[], products: Product[], settings: Settings, key: string) {
  const catalogue = products.slice(0, 200).map((p) => ({
    slug: p.slug, name: p.name, price_bdt: p.price, was_bdt: p.oldPrice, colors: p.colors, for: p.departments, type: p.type,
    sizes_available: p.sizes.filter((s) => left(p, s) > 0), about: p.description.slice(0, 160),
  }));
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || "gemini-flash-latest"}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    signal: AbortSignal.timeout(12000),
    body: JSON.stringify({
      system_instruction: { parts: [{ text: `You are the shop assistant for ${site.name}, a clothing shop in Bangladesh. Reply in the customer's own language and script (English, Bangla or Banglish), in at most three short sentences of plain text. Only talk about this shop and products in the catalogue. Never invent products, stock, discounts, delivery times or policies. If you do not know, say so and point to the Contact page. Put up to 3 fitting products in "slugs", or none. ${deliveryText(settings).en}\nCATALOGUE: ${JSON.stringify(catalogue)}` }] },
      contents: [...history.map((t) => ({ role: t.from === "me" ? "user" : "model", parts: [{ text: hidePhones(t.text) }] })), { role: "user", parts: [{ text: hidePhones(message) }] }],
      generationConfig: { responseMimeType: "application/json", responseSchema: { type: "OBJECT", properties: { reply: { type: "STRING" }, slugs: { type: "ARRAY", items: { type: "STRING" } } }, required: ["reply", "slugs"] } },
    }),
  });
  if (!res.ok) throw new Error(`Gemini status ${res.status}`);
  const data = await res.json();
  const parts: { text?: string; thought?: boolean }[] = data?.candidates?.[0]?.content?.parts ?? [];
  const out = JSON.parse(parts.filter((p) => !p.thought).map((p) => p.text ?? "").join(""));
  const reply = text(out.reply, 800);
  if (!reply) throw new Error("Gemini gave no text");
  return { reply, products: products.filter((p) => Array.isArray(out.slugs) && out.slugs.includes(p.slug)).slice(0, 3) };
}

/** Finds an order from its number and the phone number, both written in the chat. */
async function orderReply(req: Request, message: string, history: Turn[]) {
  const lang = langOf(message);
  const mine = [message, ...history.filter((t) => t.from === "me").map((t) => t.text).reverse()];
  const id = mine.map(orderIdIn).find(Boolean);
  const tel = phone(mine.map(phoneIn).find(Boolean));
  if (!id || !tel) return {
    en: "Send me your order number, like HB-260101-1234, and the mobile number you ordered with.",
    bn: "আপনার অর্ডার নম্বর (যেমন HB-260101-1234) আর যে মোবাইল নম্বর দিয়ে অর্ডার করেছেন সেটা লিখুন।",
    mix: "Apnar order number (jemon HB-260101-1234) ar je mobile number diye order korechen sheta likhun.",
  }[lang];
  const o = await track(req, `HB-${id}`, tel);
  if (o === "slow") return "Too many tries. Please wait a few minutes.";
  if (!o) return { en: "No order matches that number and phone. Check both and try again.", bn: "এই নম্বর আর ফোনে কোনো অর্ডার পাইনি। দুটোই মিলিয়ে দেখুন।", mix: "Ei number ar phone e kono order pai ni. Dutoi miliye dekhun." }[lang];
  const status = statusLabel[o.status];
  return { en: `Order ${o.id}: ${status}. Total ${taka(o.total)}.`, bn: `অর্ডার ${o.id}: ${status}। মোট ${taka(o.total)}।`, mix: `Order ${o.id}: ${status}. Mot ${taka(o.total)}.` }[lang];
}

/** The last search comes back from the browser, so rebuild it from known fields only. */
function cleanQuery(q: unknown): Query | undefined {
  if (!q || typeof q !== "object") return undefined;
  const o = q as Record<string, unknown>;
  const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
  return {
    tokens: (Array.isArray(o.tokens) ? o.tokens : []).filter((t): t is string => typeof t === "string").slice(0, 12).map((t) => t.slice(0, 40)),
    size: typeof o.size === "string" ? o.size.slice(0, 12) : undefined, age: n(o.age), max: n(o.max), min: n(o.min),
    order: o.order === "low" || o.order === "high" ? o.order : undefined,
  };
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const message = text(body?.message, 300);
  if (!message) return Response.json({ error: "Write a question first." }, { status: 400 });
  try {
    if ((await hits(`chat:${ipOf(req)}`, 60)) > 25) return Response.json({ error: "That was fast. Wait a minute and ask again." }, { status: 429 });
    const history: Turn[] = (Array.isArray(body.history) ? body.history : []).slice(-8)
      .filter((t: Turn) => (t?.from === "me" || t?.from === "shop") && typeof t.text === "string").map((t: Turn) => ({ from: t.from, text: t.text.slice(0, 400) }));

    const askedForOrder = history.at(-1)?.from === "shop" && /HB-260101-1234/.test(history.at(-1)!.text) && Boolean(phoneIn(message));
    if (asksOrder(message) || askedForOrder) return Response.json({ reply: await orderReply(req, message, history), products: [] });

    const [products, settings] = await Promise.all([liveProducts(), getSettings()]);
    const { size } = parse(message);
    const key = process.env.GEMINI_API_KEY;
    if (key) {
      try {
        const r = await geminiReply(message, history, products, settings, key);
        return Response.json({ reply: r.reply, products: r.products.map((p) => p.slug), size });
      } catch (e) { console.error("Chat model failed, using the built-in assistant:", e instanceof Error ? e.message : "unknown"); }
    }
    const a = answer(message, products, settings, cleanQuery(body.query));
    return Response.json({ reply: a.reply, products: a.products.map((p) => p.slug), query: a.query, size: a.query?.size ?? size });
  } catch (e) {
    console.error("Chat failed:", e instanceof Error ? e.message : "unknown");
    return Response.json({ error: "I cannot look that up right now. Please try again." }, { status: 502 });
  }
}
