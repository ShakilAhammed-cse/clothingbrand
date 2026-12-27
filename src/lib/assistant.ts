import { colorHex, type Product } from "@/data/products";
import type { Settings } from "@/data/site";
import { taka } from "./format";
import { colorOf, findProducts, isEmpty, latinDigits, nounsOf, parse, type Query } from "./search";

/** The built-in shop assistant. It needs no outside service and answers in English, Bangla or Banglish. */
export type Lang = "en" | "bn" | "mix";
type Say = Record<Lang, string>;
export type Answer = { reply: string; products: Product[]; query?: Query };

const mixWords = /\b(ache|ase|koto|dam|daam|lagbe|chai|dao|den|dekhao|dekhan|nibo|kinbo|amar|amake|ami|apnar|apnara|apni|kobe|kothay|kivabe|kibhabe|jonno|moddhe|modhe|vai|bhai|apu|hobe|pabo|korbo|kori|notun|shosta|sosta|kalo|shada|lal|nil|shobuj|kichu|aro|takar|dhonnobad|theke|koy|niben|ki|ta)\b/i;
export const langOf = (m: string): Lang => (/[\u0980-\u09ff]/.test(m) ? "bn" : mixWords.test(m) ? "mix" : "en");

export const orderIdIn = (m: string) => latinDigits(m).toUpperCase().match(/HB-?(\d{6})-?(\d{4})/)?.slice(1).join("-");
export const phoneIn = (m: string) => latinDigits(m).replace(/[\s-]/g, "").match(/(?:\+?88)?01[3-9]\d{8}/)?.[0];
export const asksOrder = (m: string) => Boolean(orderIdIn(m)) || /\b(track|where is my|my order|order status|order kothay|order kobe|amar order|parcel)\b|আমার অর্ডার|পার্সেল/i.test(m);

export function deliveryText(s: Settings): Say {
  const [a, b] = [taka(s.feeDhaka), taka(s.feeOutside)];
  const free = s.freeFrom > 0;
  return {
    en: `Delivery is ${a} inside Dhaka and ${b} outside.${free ? ` It is free from ${taka(s.freeFrom)}.` : ""} You pay cash when it arrives.`,
    bn: `ঢাকার ভিতরে ডেলিভারি ${a}, ঢাকার বাইরে ${b}।${free ? ` ${taka(s.freeFrom)} বা বেশি কিনলে ডেলিভারি ফ্রি।` : ""} হাতে পেয়ে ক্যাশে টাকা দেবেন।`,
    mix: `Dhakar vitore delivery ${a}, Dhakar baire ${b}.${free ? ` ${taka(s.freeFrom)} ba beshi kinle delivery free.` : ""} Hate peye cash e taka diben.`,
  };
}

function reach(s: Settings): Say {
  const at = [s.phone, s.whatsapp && `WhatsApp ${s.whatsapp}`, s.email].filter(Boolean).join(", ");
  return at
    ? { en: `You can reach us at ${at}.`, bn: `আমাদের সাথে যোগাযোগ করুন: ${at}।`, mix: `Amader shathe jogajog korun: ${at}.` }
    : { en: "Write to us on the Contact page with your number and we will call you.", bn: "Contact পেজে আপনার নম্বর দিয়ে লিখুন, আমরা কল করবো।", mix: "Contact page e apnar number diye likhun, amra call korbo." };
}

const topics: { test: RegExp; say: (s: Settings) => Say }[] = [
  { test: /return|exchange|refund|ferot|bodla|ফেরত|বদল|রিটার্ন/i, say: (s) => { const r = reach(s); return {
    en: `I do not have the return rules here, so please ask before you order. ${r.en}`, bn: `ফেরত বা বদলের নিয়ম আমার জানা নেই, অর্ডারের আগে জেনে নিন। ${r.bn}`, mix: `Ferot ba bodoler niyom amar jana nei, order er age jene nin. ${r.mix}` }; } },
  { test: /how long|when will|koto din|kotodin|kobe pabo|kobe pab|delivery time|কত দিন|কতদিন|কবে পাব|কবে পাবো/i, say: () => ({
    en: "We agree the delivery day with you on the phone when we call to confirm the order.", bn: "অর্ডার কনফার্ম করতে কল করার সময় ডেলিভারির দিন ঠিক করা হয়।", mix: "Order confirm korte call korar shomoy delivery r din thik kora hoy." }) },
  { test: /deliver|shipping|payment|\bpay\b|cash|\bcod\b|bkash|nagad|charge|ডেলিভারি|পেমেন্ট|বিকাশ|নগদ|চার্জ/i, say: deliveryText },
  { test: /how (do|to|can) i? ?(order|buy)|order kor(bo|te|e)|kivabe|kibhabe|কিভাবে|কীভাবে|অর্ডার কর/i, say: () => ({
    en: "Open a product, pick a size and tap Add to bag. At checkout, leave your name, number and address. You pay when it arrives.",
    bn: "একটা প্রোডাক্ট খুলে সাইজ বেছে Add to bag চাপুন। Checkout এ নাম, নম্বর আর ঠিকানা দিন। টাকা দেবেন হাতে পেয়ে।",
    mix: "Ekta product khule size beche Add to bag chapun. Checkout e naam, number ar thikana din. Taka diben hate peye." }) },
  { test: /which size|what size|size (chart|guide|help)|fit me|kon size|konta size|কোন সাইজ|মাপ/i, say: (s) => { const r = reach(s); return {
    en: `I cannot measure you from here, so send us your height and chest before you order. ${r.en}`, bn: `আমি এখান থেকে মাপ বলতে পারি না, অর্ডারের আগে উচ্চতা আর বুকের মাপ জানান। ${r.bn}`, mix: `Ami ekhan theke map bolte pari na, order er age uchchota ar buker map janan. ${r.mix}` }; } },
  { test: /contact|phone number|whatsapp|call you|address|showroom|jogajog|thikana|যোগাযোগ|ঠিকানা|ফোন নম্বর/i, say: (s) => { const r = reach(s); return s.address ? { en: `${r.en} We are at ${s.address}.`, bn: `${r.bn} ঠিকানা: ${s.address}।`, mix: `${r.mix} Thikana: ${s.address}.` } : r; } },
  { test: /thank|dhonnobad|ধন্যবাদ/i, say: () => ({ en: "You are welcome. Ask me anything else about the clothes.", bn: "আপনাকেও ধন্যবাদ। আর কিছু লাগলে বলুন।", mix: "Apnakeo dhonnobad. Ar kichu lagle bolun." }) },
];

const hello = /^\s*(hi|hello|hey|salam|assalam\w*|kemon|হাই|হ্যালো|সালাম|আসসালাম)/i;

const onlyLimits = (q: Query) => !nounsOf(q.tokens).length;

/** "In white?" after "show me shirts" keeps looking at shirts. */
function follow(now: Query, before?: Query): Query {
  if (!before || isEmpty(now) || !onlyLimits(now)) return now;
  const color = colorOf(now.tokens)?.toLowerCase();
  const kept = before.tokens.filter((t) => !now.tokens.includes(t) && !(color && colorOf([t]))
    && !(now.tokens.some((n) => ["men", "women", "kids"].includes(n)) && ["men", "women", "kids"].includes(t)));
  return { tokens: [...kept, ...now.tokens], size: now.size ?? before.size, age: now.age ?? before.age, max: now.max ?? (now.min ? undefined : before.max), min: now.min ?? (now.max ? undefined : before.min), order: now.order ?? before.order };
}

export function answer(message: string, products: Product[], settings: Settings, before?: Query): Answer {
  const lang = langOf(message);
  const topic = topics.find((t) => t.test.test(message));
  if (topic) return { reply: topic.say(settings)[lang], products: [] };

  const now = parse(message);
  const wantsNew = /\b(new|newest|latest|notun)\b|নতুন/i.test(message) && isEmpty(now);
  const wantsSale = /\b(sale|discount|offer)\b|ছাড়|অফার|ডিসকাউন্ট/i.test(message);
  if (wantsSale) {
    const list = products.filter((p) => p.oldPrice).slice(0, 3);
    return list.length
      ? { products: list, reply: { en: "These have a lower price right now.", bn: "এগুলোর দাম এখন কম।", mix: "Egulor dam ekhon kom." }[lang] }
      : { products: [], reply: { en: "Nothing is on sale right now.", bn: "এখন কোনো ছাড় চলছে না।", mix: "Ekhon kono offer cholche na." }[lang] };
  }
  if (wantsNew) return { products: products.slice(0, 3), reply: { en: "These are the newest pieces.", bn: "এগুলো সবচেয়ে নতুন।", mix: "Egulo shobcheye notun." }[lang] };
  if (hello.test(message) && nounsOf(now.tokens).length <= 2 && !now.max && !now.size && !findProducts(products, now, 1).length)
    return { products: [], reply: { en: "Hello. Tell me a colour, a size or a budget and I will look for you.", bn: "স্বাগতম। রং, সাইজ বা বাজেট বলুন, আমি খুঁজে দিচ্ছি।", mix: "Shagotom. Rong, size ba budget bolun, ami khuje dicchi." }[lang] };

  const q = follow(now, before);
  const found = findProducts(products, q, 3);
  if (found.length) {
    const one = found.length === 1;
    return { products: found, query: q, reply: q.order === "low"
      ? { en: "Here are the lowest prices first.", bn: "সবচেয়ে কম দাম আগে দিলাম।", mix: "Shobcheye kom dam age dilam." }[lang]
      : { en: one ? "This one fits what you asked for." : "These fit what you asked for.", bn: one ? "এইটা আপনার চাওয়ার সাথে মিলে।" : "এগুলো আপনার চাওয়ার সাথে মিলে।", mix: one ? "Eta apnar chawar shathe mile." : "Egulo apnar chawar shathe mile." }[lang] };
  }

  // Nothing fits all of it: offer the closest pieces and say plainly that they are not an exact match.
  const loose = nounsOf(q.tokens).length ? findProducts(products, { tokens: nounsOf(q.tokens) }, 3) : [];
  if (loose.length) return { products: loose, query: { tokens: nounsOf(q.tokens) }, reply: {
    en: "Nothing fits all of that. These are the closest.", bn: "সব মিলিয়ে কিছু পেলাম না। কাছাকাছি এগুলো আছে।", mix: "Shob miliye kichu pelam na. Kachakachi egulo ache." }[lang] };
  const example = Object.keys(colorHex)[1].toLowerCase();
  return { products: [], reply: {
    en: `We do not have that right now. Try something like “${example} hoodie size L” or “under 1500”.`,
    bn: "এটা এখন আমাদের কাছে নেই। যেমন লিখতে পারেন: “কালো হুডি” বা “১৫০০ টাকার মধ্যে”।",
    mix: "Eta ekhon amader kache nei. Jemon likhte paren: “kalo hoodie” ba “1500 takar moddhe”." }[lang] };
}
