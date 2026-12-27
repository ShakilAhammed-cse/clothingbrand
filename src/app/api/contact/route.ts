import { randomUUID } from "node:crypto";
import type { Message } from "@/data/orders";
import { phone, text } from "@/lib/validate";
import { ipOf } from "@/server/auth";
import { hits, put } from "@/server/db";
import { notifyOwner } from "@/server/notify";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const name = text(body?.name, 80);
  const tel = phone(body?.phone);
  const message = text(body?.message, 1500);
  if (name.length < 2) return Response.json({ error: "Enter your name." }, { status: 400 });
  if (!tel) return Response.json({ error: "Enter a Bangladeshi mobile number, like 01712345678." }, { status: 400 });
  if (message.length < 5) return Response.json({ error: "Write a short message." }, { status: 400 });

  let saved = false;
  try {
    if ((await hits(`contact:${ipOf(req)}`, 600)) > 10) return Response.json({ error: "Too many messages. Please wait a few minutes." }, { status: 429 });
    const row: Message = { id: randomUUID(), at: Date.now(), name, phone: tel, text: message, read: false };
    await put("messages", { [row.id]: row });
    saved = true;
  } catch (e) { console.error("Message not saved:", e instanceof Error ? e.message : "unknown"); }
  const told = await notifyOwner(`Message from ${name}, ${tel}\n\n${message}`);
  if (!saved && told !== "sent") return Response.json({ error: "The message did not reach us. Please try again in a moment." }, { status: 502 });
  return Response.json({ ok: true });
}
