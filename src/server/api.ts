import "server-only";
import { denyApi } from "./auth";
import { NoStorage } from "./db";

/** Wraps an admin route: checks the login, reads the JSON body and turns problems into a readable answer. */
export const adminRoute = (work: (body: Record<string, unknown>) => Promise<object | string | void>) => async (req: Request) => {
  const no = await denyApi(req);
  if (no) return no;
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ error: "The form could not be read." }, { status: 400 });
  try {
    const result = await work(body);
    return typeof result === "string" ? Response.json({ error: result }, { status: 400 }) : Response.json(result ?? { ok: true });
  } catch (e) {
    console.error("Admin change failed:", e instanceof Error ? e.message : "unknown");
    return Response.json({ error: e instanceof NoStorage ? e.message : "It could not be saved. Please try again." }, { status: 502 });
  }
};
