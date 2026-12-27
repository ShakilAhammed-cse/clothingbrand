import { statuses, type Status } from "@/data/orders";
import { text } from "@/lib/validate";
import { adminRoute } from "@/server/api";
import { setStatus } from "@/server/shop";

export const POST = adminRoute(async (b) => {
  if (!statuses.includes(b.status as Status)) return "Choose a status.";
  const result = await setStatus(text(b.id, 20), b.status as Status);
  return "error" in result ? result.error : { ok: true };
});
