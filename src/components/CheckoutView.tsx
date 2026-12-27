"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { deliveryFee, zones, type Zone } from "@/data/site";
import { taka } from "@/lib/format";
import { post } from "@/lib/post";
import { useShop } from "@/lib/shop";
import { clearCart, lineKey, useCart } from "@/lib/store";
import { useUi } from "@/lib/ui";
import { phone } from "@/lib/validate";
import { Field } from "./Field";
import { ProductMedia } from "./ProductMedia";

type Done = { id: string; total: number };

export function CheckoutView() {
  const { settings } = useShop();
  const { lines, blocked, total: subtotal } = useCart();
  const { open } = useUi();
  const router = useRouter();
  /** Stays the same while an answer is missing, so a repeated try cannot make a second order. */
  const key = useRef("");
  const sending = useRef(false);
  const [zone, setZone] = useState<Zone>("dhaka");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const fee = deliveryFee(settings, zone, subtotal);

  useEffect(() => { if (done) { window.scrollTo({ top: 0 }); doneRef.current?.focus({ preventScroll: true }); } }, [done]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending.current) return;
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const found: Record<string, string> = {};
    if (f.name.trim().length < 2) found.name = "Enter your name";
    if (!phone(f.phone)) found.phone = "Enter a mobile number like 01712345678";
    if (f.address.trim().length < 8) found.address = "Enter your house, road and area";
    setErrors(found);
    setFailed("");
    const first = Object.keys(found)[0];
    if (first) { form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(); return; }
    sending.current = true;
    setBusy(true);
    key.current ||= Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
    const res = await post<Done>("/api/order", { ...f, zone, key: key.current, total: subtotal + fee, lines: lines.map(({ slug, size, color, qty }) => ({ slug, size, color, qty })) });
    sending.current = false;
    setBusy(false);
    if (res.error !== undefined) {
      setFailed(res.error);
      if (!res.offline) key.current = "";
      if (res.changed) router.refresh();
      return;
    }
    setDone(res.data);
    clearCart();
  };

  if (done) return (
    <section className="done">
      <motion.div className="done-mark" lang="bn" aria-hidden initial={{ scale: 0.7, rotate: -8, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>হবে</motion.div>
      <h1 ref={doneRef} tabIndex={-1}>Order received</h1>
      <p>Your order number is <b>{done.id}</b>. We will call you to confirm. Keep {taka(done.total)} ready for the delivery person.</p>
      <div className="hero-actions"><Link className="btn btn-ink" href={`/track?id=${done.id}`}>Track this order</Link><Link className="btn btn-line" href="/shop">Keep browsing</Link></div>
    </section>
  );

  if (!lines.length) return (
    <div className="shop"><header className="shop-head"><h1>Checkout</h1></header>
      <div className="empty"><p>Your bag is empty, so there is nothing to check out.</p><Link className="btn btn-ink" href="/shop">Go to the shop</Link></div></div>
  );

  return (
    <div className="shop">
      <header className="shop-head"><h1>Checkout</h1></header>
      <form className="checkout" onSubmit={submit} noValidate>
        <div className="checkout-form">
          <h2>Where should it go?</h2>
          <Field label="Name" name="name" autoComplete="name" maxLength={80} error={errors.name} />
          <Field label="Mobile number" name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} hint="We call this number to confirm" error={errors.phone} />
          <fieldset><legend>Delivery area</legend>
            <div className="choices">{zones.map((z) => (
              <label className="choice" key={z.id}><input type="radio" name="zone" value={z.id} checked={zone === z.id} onChange={() => setZone(z.id)} /><span>{z.label}<b className="price">{deliveryFee(settings, z.id, subtotal) ? taka(deliveryFee(settings, z.id, subtotal)) : "Free"}</b></span></label>
            ))}</div>
          </fieldset>
          <Field area label="Full address" name="address" autoComplete="street-address" maxLength={300} hint="House, road, area and district" error={errors.address} />
          <Field label="Note (optional)" name="note" maxLength={300} />
        </div>
        <aside className="summary" aria-label="Order summary">
          <h2>Your order</h2>
          <ul>{lines.map((l) => {
            const p = l.product;
            return <li key={lineKey(l)}><span className="thumb">{p && <ProductMedia product={p} color={l.color} sizes="64px" />}</span><span>{p?.name ?? "Removed product"}<small>{l.qty} x {l.color}, {l.size}</small>{l.problem && <small className="error">{l.problem}</small>}</span><b className="price">{p && !l.problem ? taka(p.price * l.qty) : ""}</b></li>;
          })}</ul>
          <dl><div><dt>Subtotal</dt><dd className="price">{taka(subtotal)}</dd></div><div><dt>Delivery</dt><dd className="price">{fee ? taka(fee) : "Free"}</dd></div>
            <div className="total"><dt>Pay on delivery</dt><dd className="price"><motion.span key={subtotal + fee} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ display: "inline-block" }}>{taka(subtotal + fee)}</motion.span></dd></div></dl>
          {failed && <p className="error" role="alert">{failed}</p>}
          {blocked && <p className="error">Some pieces cannot be ordered. <button type="button" className="text-link" onClick={() => open("cart")}>Open your bag</button></p>}
          <button className="btn btn-accent" disabled={busy || blocked}>{busy ? "Sending your order" : "Place order"}</button>
        </aside>
      </form>
    </div>
  );
}
