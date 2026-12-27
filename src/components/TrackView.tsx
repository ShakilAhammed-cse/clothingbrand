"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { statusLabel, type Order, type Status } from "@/data/orders";
import { taka } from "@/lib/format";
import { post } from "@/lib/post";
import { Field } from "./Field";

type Found = Pick<Order, "id" | "at" | "status" | "total"> & { lines: { name: string; size: string; color: string; qty: number }[] };
const path: Status[] = ["new", "confirmed", "sent", "delivered"];
const words: Record<Status, string> = { ...statusLabel, new: "Received" };

export function TrackView() {
  const params = useSearchParams();
  const [state, setState] = useState<{ busy?: boolean; error?: string; order?: Found }>({});
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state.busy) return;
    const body = Object.fromEntries(new FormData(e.currentTarget));
    setState({ busy: true });
    const res = await post<Found>("/api/track", body);
    setState(res.error !== undefined ? { error: res.error } : { order: res.data });
  };
  const o = state.order;
  const at = o ? path.indexOf(o.status) : -1;
  return (
    <div className="shop">
      <header className="shop-head"><h1>Track order</h1></header>
      <div className="contact">
        <form className="contact-form" onSubmit={submit} noValidate>
          <Field label="Order number" name="id" placeholder="HB-260101-1234" defaultValue={params.get("id") ?? ""} maxLength={20} autoComplete="off" />
          <Field label="Mobile number" name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} hint="The one you ordered with" />
          {state.error && <p className="error" role="alert">{state.error}</p>}
          <button className="btn btn-ink" disabled={state.busy}>{state.busy ? "Looking" : "Find my order"}</button>
        </form>
        {o && (
          <motion.section className="summary" aria-live="polite" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
            <h2>{o.id}</h2>
            {o.status === "cancelled" ? <p>This order was cancelled.</p> : (
              <ol className="track">{path.map((s, i) => <li key={s} data-done={i <= at} aria-current={i === at ? "step" : undefined}>{words[s]}</li>)}</ol>
            )}
            <ul className="track-lines">{o.lines.map((l, i) => <li key={i}><span>{l.qty} x {l.name}<small>{l.color}, {l.size}</small></span></li>)}</ul>
            <dl><div className="total"><dt>Total with delivery</dt><dd className="price">{taka(o.total)}</dd></div></dl>
          </motion.section>
        )}
      </div>
    </div>
  );
}
