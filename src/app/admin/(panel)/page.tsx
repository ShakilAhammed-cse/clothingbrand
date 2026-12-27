import Link from "next/link";
import { OrderTable } from "@/components/admin/OrderTable";
import { SalesChart } from "@/components/admin/SalesChart";
import { taka } from "@/lib/format";
import { dayKey, shortDay } from "@/lib/time";
import { requireAdmin } from "@/server/auth";
import { telegramReady } from "@/server/notify";
import { allOrders, allProducts, getSettings } from "@/server/shop";

export default async function Today() {
  await requireAdmin();
  const [orders, products, settings] = await Promise.all([allOrders(), allProducts(), getSettings()]);
  const now = Date.now();
  const real = orders.filter((o) => o.status !== "cancelled");
  const days = Array.from({ length: 14 }, (_, i) => {
    const at = now - (13 - i) * 864e5;
    const list = real.filter((o) => dayKey(o.at) === dayKey(at));
    return { label: shortDay(at), total: list.reduce((n, o) => n + o.total, 0), orders: list.length };
  });
  const today = days[13];
  const before = days[12];
  const toCollect = real.filter((o) => o.status !== "delivered");
  const low = products.flatMap((p) => Object.entries(p.stock).filter(([, n]) => n <= 3).map(([size, n]) => ({ p, size, n }))).sort((a, b) => a.n - b.n).slice(0, 8);
  const todo = [
    !settings.phone && !settings.whatsapp && { text: "Add your phone or WhatsApp number", href: "/admin/settings" },
    !telegramReady && { text: "Connect Telegram to get a message for each order. See README.md", href: "" },
    !process.env.GEMINI_API_KEY && { text: "The chat uses its built-in answers. Add a Gemini key for freer conversation. See README.md", href: "" },
  ].filter((x) => !!x);

  return (
    <>
      <header className="page-head"><h1>Today</h1></header>
      <dl className="stats">
        <div><dt>New orders to confirm</dt><dd>{orders.filter((o) => o.status === "new").length}</dd><small>{today.orders} came in today</small></div>
        <div><dt>Ordered today</dt><dd>{taka(today.total)}</dd><small>{taka(before.total)} yesterday</small></div>
        <div><dt>Cash still to collect</dt><dd>{taka(toCollect.reduce((n, o) => n + o.total, 0))}</dd><small>{toCollect.length} open {toCollect.length === 1 ? "order" : "orders"}</small></div>
      </dl>
      <section className="box"><h2>Ordered per day, last 14 days</h2><SalesChart days={days} /></section>
      <div className="cols">
        <section className="box"><h2>Latest orders</h2>
          {orders.length ? <OrderTable orders={orders.slice(0, 6)} /> : <p className="quiet">No orders yet. They will show up here as soon as a customer checks out.</p>}</section>
        <section className="box"><h2>Running low</h2>
          {low.length ? <ul className="rows">{low.map(({ p, size, n }) => <li key={p.slug + size}><Link href={`/admin/products/${p.slug}`}>{p.name}, {size}</Link><b>{n ? `${n} left` : "Sold out"}</b></li>)}</ul>
            : <p className="quiet">Nothing is low. Only sizes with a stock number are counted.</p>}</section>
      </div>
      {todo.length > 0 && <section className="box"><h2>Still to set up</h2><ul className="rows">{todo.map((t) => <li key={t.text}>{t.href ? <Link href={t.href}>{t.text}</Link> : <span>{t.text}</span>}</li>)}</ul></section>}
    </>
  );
}
