import Link from "next/link";
import { OrderTable } from "@/components/admin/OrderTable";
import { statuses, statusLabel, type Status } from "@/data/orders";
import { requireAdmin } from "@/server/auth";
import { allOrders } from "@/server/shop";

export const metadata = { title: "Orders" };

export default async function Orders({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdmin();
  const { status, q, page } = await searchParams;
  const orders = await allOrders();
  const find = typeof q === "string" ? q.trim().toLowerCase() : "";
  const on = statuses.includes(status as Status) ? (status as Status) : null;
  const list = orders.filter((o) => (!on || o.status === on) && (!find || [o.id, o.name, o.phone, o.address].some((v) => v.toLowerCase().includes(find))));
  const size = 30;
  const pages = Math.max(1, Math.ceil(list.length / size));
  const at = Math.min(pages, Math.max(1, Number(page) || 1));
  const link = (p: Record<string, string | null>) => {
    const s = new URLSearchParams(Object.entries({ status: on, q: find || null, ...p }).filter((e): e is [string, string] => !!e[1])).toString();
    return s ? `/admin/orders?${s}` : "/admin/orders";
  };
  return (
    <>
      <header className="page-head"><h1>Orders</h1>
        <form className="find" action="/admin/orders">{on && <input type="hidden" name="status" value={on} />}<input type="search" name="q" defaultValue={find} aria-label="Find an order" placeholder="Name, phone or order number" /><button className="btn btn-line">Find</button></form>
      </header>
      <nav className="tabline" aria-label="Order status">
        {[null, ...statuses].map((s) => <Link key={s ?? "all"} href={link({ status: s })} aria-current={on === s ? "page" : undefined}>{s ? statusLabel[s] : "All"} <small>{s ? orders.filter((o) => o.status === s).length : orders.length}</small></Link>)}
      </nav>
      <section className="box">
        {list.length ? <OrderTable orders={list.slice((at - 1) * size, at * size)} /> : <p className="quiet">{orders.length ? "No order matches this." : "No orders yet. They will show up here as soon as a customer checks out."}</p>}
        {pages > 1 && <p className="pager">{at > 1 && <Link href={link({ page: String(at - 1) })}>Newer</Link>}<span>Page {at} of {pages}</span>{at < pages && <Link href={link({ page: String(at + 1) })}>Older</Link>}</p>}
      </section>
    </>
  );
}
