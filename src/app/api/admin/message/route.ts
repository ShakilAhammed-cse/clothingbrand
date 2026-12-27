import type { Message } from "@/data/orders";
import { text } from "@/lib/validate";
import { adminRoute } from "@/server/api";
import { get, put, remove } from "@/server/db";

export const POST = adminRoute(async (b) => {
  const id = text(b.id, 60);
  const m = await get<Message>("messages", id);
  if (!m) return "This message is not here any more.";
  await put("messages", { [id]: { ...m, read: b.read === true } });
});

export const DELETE = adminRoute(async (b) => { await remove("messages", [text(b.id, 60)]); });
