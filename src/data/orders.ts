import type { Zone } from "./site";

export const statuses = ["new", "confirmed", "sent", "delivered", "cancelled"] as const;
export type Status = (typeof statuses)[number];
export const statusLabel: Record<Status, string> = { new: "New", confirmed: "Confirmed", sent: "On the way", delivered: "Delivered", cancelled: "Cancelled" };

export type OrderLine = { slug: string; name: string; size: string; color: string; qty: number; price: number; /** Taken from counted stock, so a cancelled order gives it back. */ counted: boolean };
export type Order = {
  id: string; key: string; at: number; status: Status; name: string; phone: string; address: string; zone: Zone; note: string;
  lines: OrderLine[]; subtotal: number; fee: number; total: number;
};
export type Message = { id: string; at: number; name: string; phone: string; text: string; read: boolean };
