import { randomBytes } from "node:crypto";
import { denyApi } from "@/server/auth";
import { NoStorage, putImage } from "@/server/db";

const MAX = 3_000_000;

/** Reads the first bytes, because the file name and type sent by a browser can be wrong. */
function kind(b: Buffer) {
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return "webp";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  return null;
}

export async function POST(req: Request) {
  const no = await denyApi(req);
  if (no) return no;
  if (Number(req.headers.get("content-length")) > MAX) return Response.json({ error: "This photo is too big." }, { status: 413 });
  const bytes = Buffer.from(await req.arrayBuffer());
  if (bytes.length > MAX) return Response.json({ error: "This photo is too big." }, { status: 413 });
  const type = kind(bytes);
  if (!type) return Response.json({ error: "Use a JPG, PNG or WebP photo." }, { status: 400 });
  try {
    const id = `${randomBytes(12).toString("hex")}.${type}`;
    await putImage(id, bytes);
    return Response.json({ path: `/media/${id}` });
  } catch (e) {
    console.error("Photo not saved:", e instanceof Error ? e.message : "unknown");
    return Response.json({ error: e instanceof NoStorage ? e.message : "The photo could not be saved. Please try again." }, { status: 502 });
  }
}
