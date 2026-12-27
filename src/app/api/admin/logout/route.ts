import { denyApi, endSession } from "@/server/auth";

export async function POST(req: Request) {
  const no = await denyApi(req);
  if (no) return no;
  await endSession();
  return Response.json({ ok: true });
}
