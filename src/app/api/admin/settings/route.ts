import { text } from "@/lib/validate";
import { adminRoute } from "@/server/api";
import { saveSettings } from "@/server/shop";

const money = (v: unknown) => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 1_000_000;
const link = (v: unknown) => { const t = text(v, 200); return !t || /^https:\/\/[^\s"<>]+$/.test(t) ? t : null; };

export const POST = adminRoute(async (b) => {
  const facebook = link(b.facebook);
  const instagram = link(b.instagram);
  const email = text(b.email, 100);
  const phone = text(b.phone, 20);
  const whatsapp = text(b.whatsapp, 20);
  if (facebook === null || instagram === null) return "Facebook and Instagram links must start with https://";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "The email address does not look right.";
  if ([phone, whatsapp].some((n) => n && !/^\+?[\d\s-]{6,20}$/.test(n))) return "Phone numbers can only have digits, spaces and a plus.";
  if (!money(b.feeDhaka) || !money(b.feeOutside) || !money(b.freeFrom)) return "Delivery amounts must be whole numbers in taka.";
  if (typeof b.accent !== "string" || !/^#[0-9a-f]{6}$/i.test(b.accent)) return "Choose a colour.";
  await saveSettings({ facebook, instagram, email, phone, whatsapp, address: text(b.address, 200), feeDhaka: b.feeDhaka as number, feeOutside: b.feeOutside as number, freeFrom: b.freeFrom as number, accent: b.accent });
});
