import { getImage } from "@/server/db";

const types: Record<string, string> = { webp: "image/webp", jpg: "image/jpeg", png: "image/png" };

/** Photos uploaded in the admin panel. A name is never reused, so browsers may keep them for good. */
export async function GET(_: Request, { params }: RouteContext<"/media/[id]">) {
  const { id } = await params;
  const bytes = await getImage(id);
  if (!bytes) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(bytes), { headers: { "content-type": types[id.split(".")[1]], "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" } });
}
