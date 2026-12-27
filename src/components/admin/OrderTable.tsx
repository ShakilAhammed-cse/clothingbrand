import Link from "next/link";
import { statusLabel, type Order } from "@/data/orders";
import { taka } from "@/lib/format";
import { when } from "@/lib/time";

export function OrderTable({ orders }: { orders: Order[] }) {
  return (
    <ul className="order-list">
      {orders.map((o) => (
        <li key={o.id}><Link href={`/admin/orders/${o.id}`}>
          <span><b>{o.name}</b><small>{o.id}</small></span>
          <span><small>{when(o.at)}</small><small>{o.lines.reduce((n, l) => n + l.qty, 0)} pcs, {o.zone === "dhaka" ? "Dhaka" : "outside Dhaka"}</small></span>
          <span className="status" data-s={o.status}>{statusLabel[o.status]}</span>
          <b className="price">{taka(o.total)}</b>
        </Link></li>
      ))}
    </ul>
  );
}
