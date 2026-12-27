import { phone, text } from "@/lib/validate";
import { track } from "@/server/track";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const id = text(body?.id, 20);
  const tel = phone(body?.phone);
  if (!id || !tel) return Response.json({ error: "Enter the order number and the mobile number you ordered with." }, { status: 400 });
  const order = await track(req, id, tel);
  if (order === "slow") return Response.json({ error: "Too many tries. Please wait a few minutes." }, { status: 429 });
  return order ? Response.json(order) : Response.json({ error: "No order matches that number and phone. Check both and try again." }, { status: 404 });
}
