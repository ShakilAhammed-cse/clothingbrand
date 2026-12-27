import { checkLogin, ipOf, loginReady, startSession } from "@/server/auth";
import { clearHits, hits } from "@/server/db";

export async function POST(req: Request) {
  if (!loginReady) return Response.json({ error: "Set ADMIN_PASSWORD first (at least 8 characters). See README.md." }, { status: 503 });
  const body = await req.json().catch(() => null);
  const key = `login:${ipOf(req)}`;
  if ((await hits(key, 900)) > 8) return Response.json({ error: "Too many tries. Wait 15 minutes." }, { status: 429 });
  if (!checkLogin(String(body?.user ?? "").slice(0, 200), String(body?.password ?? "").slice(0, 200))) return Response.json({ error: "Wrong name or password." }, { status: 401 });
  await clearHits(key);
  await startSession();
  return Response.json({ ok: true });
}
