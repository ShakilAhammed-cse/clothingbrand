import "server-only";
import type { Order } from "@/data/orders";
import { ipOf } from "./auth";
import { hits } from "./db";
import { getOrder } from "./shop";

export type Tracked = Pick<Order, "id" | "at" | "status" | "total"> & { lines: Pick<Order["lines"][number], "name" | "size" | "color" | "qty">[] };

/** Needs the order number and the phone number together, so nobody can read another person's order. */
export async function track(req: Request, id: string, tel: string): Promise<Tracked | null | "slow"> {
  if ((await hits(`track:${ipOf(req)}`, 600)) > 20) return "slow";
  const o = await getOrder(id.trim().toUpperCase());
  if (!o || o.phone !== tel) return null;
  return { id: o.id, at: o.at, status: o.status, total: o.total, lines: o.lines.map(({ name, size, color, qty }) => ({ name, size, color, qty })) };
}
