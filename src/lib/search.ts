import { colorHex, left, productTypes, soldOut, type Color, type Department, type Product } from "@/data/products";

const words: Record<string, string> = {
  grey: "gray", tshirt: "tee", "t-shirt": "tee", genji: "tee", pants: "jeans", pant: "jeans", trouser: "jeans", trousers: "jeans", shoe: "shoes", juta: "shoes", sneakers: "sneaker",
  panjabi: "panjabi", punjabi: "panjabi", sari: "saree", shari: "saree", threepiece: "three-piece", frock: "dress", sweater: "knit", hudi: "hoodie",
  man: "men", mens: "men", chele: "men", cheleder: "men", purush: "men", woman: "women", womens: "women", ladies: "women", meye: "women", meyeder: "women", mohila: "women",
  kid: "kids", child: "kids", children: "kids", baby: "kids", boy: "kids", girl: "kids", baccha: "kids", bacchader: "kids", bachcha: "kids",
  kalo: "black", shada: "white", sada: "white", nil: "blue", neel: "blue", lal: "red", shobuj: "green", sobuj: "green", golapi: "pink", holud: "yellow", komola: "orange", begun: "purple", badami: "brown", dhusor: "gray",
};
/** Bangla words are matched by their start, so endings such as "শার্টের" still work. */
const bangla: [string, string][] = [
  ["টি-শার্ট", "tee"], ["টিশার্ট", "tee"], ["গেঞ্জি", "tee"], ["শার্ট", "shirt"], ["জ্যাকেট", "jacket"], ["জামা", "dress"], ["ফ্রক", "dress"], ["জুতা", "shoes"], ["জুতো", "shoes"], ["প্যান্ট", "jeans"], ["জিন্স", "jeans"],
  ["হুডি", "hoodie"], ["কোট", "coat"], ["ব্লেজার", "blazer"], ["পাঞ্জাবি", "panjabi"], ["শাড়ি", "saree"], ["থ্রি-পিস", "three-piece"],
  ["কালো", "black"], ["সাদা", "white"], ["নীল", "blue"], ["লাল", "red"], ["সবুজ", "green"], ["ধূসর", "gray"], ["গোলাপি", "pink"], ["হলুদ", "yellow"], ["কমলা", "orange"], ["বেগুনি", "purple"], ["বাদামি", "brown"],
  ["ছেলে", "men"], ["পুরুষ", "men"], ["মেয়ে", "women"], ["মহিলা", "women"], ["বাচ্চা", "kids"], ["শিশু", "kids"],
];
const sizeWords = ["XS", "S", "M", "L", "XL", "XXL"];
const stop = new Set(("a an the do you have any for in is it are there i im me my we want need looking show with and or of size price under below less than over above more taka tk bdt what which something some please find get buy give can could would like to new cheap cheaper cheapest "
  + "product products item items clothes clothing colour color year years old yr ache asen koto dam daam ki kono amar amake ami apnar lagbe chai dao den dekhao dekhan dekhte dekhi nibo kinbo er ar o ta tar kom shosta sosta beshi moddhe modhe niche nicher upore theke jonno vai bhai apu bhaiya notun kichu takar takay takai er-moddhe bochor bochorer aro arekta ekta akta ase achen shundor sundor bhalo valo koyta "
  + "আছে কি কী কত দাম টাকা টাকার মধ্যে নিচে জন্য আমার আমাকে লাগবে চাই দেখাও দেখান দেন দাও একটা একটি কোনো সাইজ সাইজের রঙের রং বছর বছরের নতুন কিছু আরো আরও কম সস্তা ভাই আপু এর ও").split(" "));

export type Query = { tokens: string[]; size?: string; age?: number; max?: number; min?: number; order?: "low" | "high" };

export const latinDigits = (s: string) => s.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));

export function parse(raw: string): Query {
  const message = latinDigits(raw).normalize("NFC").replaceAll("ড়", "ড়").replaceAll("য়", "য়");
  const lower = message.toLowerCase().replace(/৳/g, " ").replace(/(\d),(?=\d{3})/g, "$1").replace(/(\d+(?:\.\d+)?)\s*k\b/g, (_, n) => String(Number(n) * 1000));
  const age = Number(lower.match(/(\d{1,2})\s*-?\s*(?:years?|yrs?|bochor|bosor|বছর)/)?.[1]) || undefined;
  const text = lower.replace(/\d{1,2}\s*-?\s*(?:years?|yrs?)(?:\s*-?\s*old)?/g, " ").replace(/three[ -]?piece/g, "three-piece");
  const tokens = text.split(/[^\p{L}\p{M}\p{N}-]+/u).filter(Boolean).map((t) => words[t] ?? bangla.find(([b]) => t.startsWith(b.replaceAll("ড়", "ড়")))?.[1] ?? t);
  const amount = Number(text.match(/(?<!\d)\d{3,6}(?!\d)/)?.[0]) || undefined;
  const over = /\b(over|above|more than|upore|beshi)\b|উপরে|বেশি/.test(text);
  const size = message.match(/\b(XXL|XL|XS|S|M|L)\b/)?.[1]
    ?? text.match(/(?:size|সাইজ)\s+(xxl|xl|xs|s|m|l)\b/)?.[1]?.toUpperCase()
    ?? text.match(/(?<![\w'’])(xxl|xl|xs|s|m|l)\s+(?:size|সাইজ)/)?.[1]?.toUpperCase()
    ?? tokens.find((t) => /^(xxl|xl|xs)$/.test(t))?.toUpperCase()
    ?? tokens.find((t) => /^(3\d|4[0-4])$/.test(t));
  const order = /\b(cheap\w*|lowest|shosta|sosta|kom dam\w*|kom taka\w*)\b|সস্তা|কম দাম/.test(text) ? "low" : /\b(most expensive|highest|best quality)\b/.test(text) ? "high" : undefined;
  return {
    size, age, order,
    max: amount && !over ? amount : undefined,
    min: amount && over ? amount : undefined,
    tokens: tokens.filter((t) => t.length > 1 && !stop.has(t) && !/^[\d-]+$/.test(t) && !sizeWords.includes(t.toUpperCase())),
  };
}

function haystack(p: Product) {
  return [p.name, p.type, p.garment, ...p.colors, ...p.departments].join(" ").toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).concat(p.type.toLowerCase());
}

function near(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1 || a.length < 4) return false;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const nextRow = [i];
    for (let j = 1; j <= b.length; j++) nextRow[j] = Math.min(row[j] + 1, nextRow[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = nextRow;
  }
  return row[b.length] <= 1;
}

/** Clothing words we understand even when the shop has none, so "saree under 2000" never shows a shirt. */
const known = new Set([...Object.values(words), ...bangla.map(([, w]) => w), ...productTypes.map((t) => t.toLowerCase()),
  ..."lungi cap hat watch bag belt socks sock hijab burka borka orna scarf shawl sandal boots boot shorts skirt blouse kurti kurta salwar kameez suit tie underwear jersey polo glasses sunglasses ring perfume wallet".split(" ")]);

const deptOf = (tokens: string[]) => tokens.find((t): t is Department => t === "men" || t === "women" || t === "kids");
export const colorOf = (tokens: string[]) => (Object.keys(colorHex) as Color[]).find((c) => tokens.includes(c.toLowerCase()));
/** The words that name a piece of clothing, without the department and the colour. */
export const nounsOf = (tokens: string[]) => tokens.filter((t) => t !== deptOf(tokens) && t !== colorOf(tokens)?.toLowerCase());
export const isEmpty = (q: Query) => !q.tokens.length && !q.size && !q.age && !q.max && !q.min && !q.order;

const fitsAge = (size: string, age: number) => { const m = size.match(/^(\d+)-(\d+)Y$/i); return Boolean(m) && age >= Number(m![1]) && age <= Number(m![2]); };

/** Finds products by words, colour, size, age and price. Forgives small typos. */
export function findProducts(products: Product[], q: Query, limit = 6): Product[] {
  if (isEmpty(q)) return [];
  const dept = deptOf(q.tokens);
  const color = colorOf(q.tokens);
  const matches = (t: string) => products.some((p) => haystack(p).some((h) => h === t || (t.length > 2 && h.startsWith(t)) || near(t, h)));
  const nouns = nounsOf(q.tokens);
  // Filler words are ignored when something else in the sentence can be searched for.
  const useful = nouns.filter((t) => known.has(t) || matches(t));
  const limited = Boolean(dept || color || q.size || q.age || q.max || q.min || q.order);
  const rest = useful.length || limited ? useful : nouns;
  return products
    .filter((p) => (!dept || p.departments.includes(dept)) && (!color || p.colors.includes(color))
      && (!q.size || (p.sizes.includes(q.size) && left(p, q.size) > 0)) && (!q.age || p.sizes.some((s) => fitsAge(s, q.age!) && left(p, s) > 0))
      && (!q.max || p.price <= q.max) && (!q.min || p.price >= q.min))
    .map((p) => {
      const hay = haystack(p);
      const name = p.name.toLowerCase();
      let score = 0;
      for (const t of rest) {
        if (name.includes(t)) score += 4;
        else if (hay.some((h) => h === t || (t.length > 2 && h.startsWith(t)))) score += 2;
        else if (hay.some((h) => near(t, h))) score += 1;
      }
      return { p, score };
    })
    .filter((r) => !rest.length || r.score > 0)
    .sort((a, b) => Number(soldOut(a.p)) - Number(soldOut(b.p)) || (q.order ? (q.order === "low" ? a.p.price - b.p.price : b.p.price - a.p.price) : 0) || b.score - a.score)
    .slice(0, limit)
    .map((r) => r.p);
}

export type Filters = { dept?: string | null; type?: string | null; size?: string | null; color?: string | null; sort?: string | null };

export function filterProducts(products: Product[], f: Filters) {
  const list = products.filter((p) =>
    (!f.dept || p.departments.includes(f.dept as Department)) && (!f.type || p.type === f.type)
    && (!f.size || (p.sizes.includes(f.size) && left(p, f.size) > 0)) && (!f.color || p.colors.includes(f.color as Color)));
  if (f.sort === "low") list.sort((a, b) => a.price - b.price);
  if (f.sort === "high") list.sort((a, b) => b.price - a.price);
  return list;
}
