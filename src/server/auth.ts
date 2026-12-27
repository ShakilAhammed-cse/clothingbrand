import "server-only";
import { createHash, createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "hobe-admin";
const DAYS = 7;
const user = process.env.ADMIN_USER || "admin";
const password = process.env.ADMIN_PASSWORD || "";

export const loginReady = password.length >= 8;

let key: Buffer | undefined;
/** The signing key comes from the password, so changing the password signs everyone out. */
const secret = () => (key ??= scryptSync(password, `hobe-session:${user}`, 32));
const sign = (value: string) => createHmac("sha256", secret()).update(value).digest("hex");
const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export function checkLogin(u: string, p: string) {
  const okUser = same(u, user);
  const okPassword = same(p, password);
  return loginReady && okUser && okPassword;
}

export async function startSession() {
  const until = String(Date.now() + DAYS * 864e5);
  const https = (await headers()).get("x-forwarded-proto")?.startsWith("https") ?? false;
  (await cookies()).set(COOKIE, `${until}.${sign(until)}`, { httpOnly: true, sameSite: "lax", secure: https, path: "/", maxAge: DAYS * 86400 });
}

export async function endSession() { (await cookies()).delete(COOKIE); }

export async function isAdmin() {
  if (!loginReady) return false;
  const [until, mark] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return Boolean(until && mark) && same(mark, sign(until)) && Number(until) > Date.now();
}

/** For admin pages. */
export async function requireAdmin() { if (!(await isAdmin())) redirect("/admin/login"); }

/** For admin API routes. Also refuses requests that another website makes in the owner's browser. */
export async function denyApi(req: Request): Promise<Response | null> {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && URL.parse(origin)?.host !== host) return Response.json({ error: "Not allowed." }, { status: 403 });
  if (!(await isAdmin())) return Response.json({ error: "Please sign in again." }, { status: 401 });
  return null;
}

export const ipOf = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
