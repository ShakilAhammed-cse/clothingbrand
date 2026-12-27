import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderActions } from "@/components/admin/OrderActions";
import { site } from "@/data/site";
import { taka } from "@/lib/format";
import { when } from "@/lib/time";
import { waLink } from "@/lib/url";
import { requireAdmin } from "@/server/auth";
import { getOrder } from "@/server/shop";

export const metadata = { title: "Order" };

export default async function OrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  await requireAdmin();
  const o = await getOrder((await params).id);
  if (!o) notFound();
  return (
    <>
      <Link className="back no-print" href="/admin/orders">All orders</Link>
      <header className="page-head"><h1>{o.id}</h1><span className="quiet">{when(o.at)}</span></header>
      <OrderActions id={o.id} status={o.status} />
      <p className="print-only print-name">{site.name}</p>
      <div className="cols">
        <section className="box"><h2>To pack</h2>
          <ul className="pack">{o.lines.map((l, i) => <li key={i}><b>{l.qty} x</b><span>{l.name}<small>{l.color}, size {l.size}, {taka(l.price)} each</small></span><b className="price">{taka(l.price * l.qty)}</b></li>)}</ul>
          <dl className="sums"><div><dt>Subtotal</dt><dd>{taka(o.subtotal)}</dd></div><div><dt>Delivery</dt><dd>{o.fee ? taka(o.fee) : "Free"}</dd></div><div className="total"><dt>Collect in cash</dt><dd>{taka(o.total)}</dd></div></dl>
        </section>
        <section className="box"><h2>Send to</h2>
          <p className="send-to"><b>{o.name}</b><br /><a href={`tel:${o.phone}`}>{o.phone}</a><br />{o.address}<br />{o.zone === "dhaka" ? "Inside Dhaka" : "Outside Dhaka"}</p>
          {o.note && <p className="send-note">Note: {o.note}</p>}
          <div className="actions no-print"><a className="btn btn-line" href={`tel:${o.phone}`}>Call</a><a className="btn btn-line" href={waLink(o.phone)} target="_blank" rel="noreferrer">WhatsApp</a></div>
        </section>
      </div>
    </>
  );
}
