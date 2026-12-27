"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { taka } from "@/lib/format";
import { useShop } from "@/lib/shop";
import { restoreLine, setQty, useCart, type CartLine } from "@/lib/store";
import { useUi } from "@/lib/ui";
import { ProductMedia } from "./ProductMedia";
import { Qty } from "./Qty";
import { Sheet } from "./Sheet";

export function CartSheet() {
  const { panel, open } = useUi();
  const { settings } = useShop();
  const { lines, ready, blocked, total } = useCart();
  const [gone, setGone] = useState<{ line: CartLine; index: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const close = () => open(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const drop = (line: CartLine, index: number) => {
    setQty(line.key, 0);
    setGone({ line, index });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setGone(null), 6000);
  };

  return (
    <Sheet open={panel === "cart"} onClose={close} title="Your bag">
      <div className="cart-lines" data-lenis-prevent>
        <AnimatePresence initial={false}>
          {lines.map((l, i) => {
            const p = l.product;
            return (
              <motion.div key={l.key} className="cart-line" data-problem={Boolean(l.problem)} layout exit={{ opacity: 0, x: 60 }} transition={{ duration: 0.35 }}>
                {p ? <Link href={`/product/${p.slug}`} className="thumb" onClick={close} tabIndex={-1} aria-hidden><ProductMedia product={p} color={l.color} sizes="90px" /></Link> : <span className="thumb" />}
                <div>
                  {p ? <Link href={`/product/${p.slug}`} onClick={close} className="line-name">{p.name}</Link> : <span className="line-name">Removed product</span>}
                  <small>{l.color}, size {l.size}</small>
                  {l.problem && <p className="error">{l.problem}</p>}
                  {l.max > 0 && <Qty value={l.qty} max={l.max} onChange={(q) => (q < 1 ? drop(l, i) : setQty(l.key, l.qty > l.max ? l.max : q))} label={p!.name} />}
                </div>
                <div className="line-end">
                  <span className="price">{p && !l.problem ? taka(p.price * l.qty) : ""}</span>
                  <button onClick={() => drop(l, i)} aria-label={`Remove ${p?.name ?? "product"}`}>Remove</button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {!lines.length && (
          <div className="empty">
            <p>Nothing in here yet.</p>
            <Link className="btn btn-ink" href="/shop" onClick={close}>Find something to wear</Link>
          </div>
        )}
      </div>
      <AnimatePresence>
        {gone && (
          <motion.div className="undo" role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 0.25 }}>
            <span>{gone.line.product?.name ?? "Product"} removed</span>
            <button onClick={() => { restoreLine(gone.line, gone.index); setGone(null); }}>Undo</button>
          </motion.div>
        )}
      </AnimatePresence>
      {lines.length > 0 && (
        <div className="cart-foot">
          {settings.freeFrom > 0 && (
            <div className="free">
              <span>{total >= settings.freeFrom ? "Delivery is free on this order" : `${taka(settings.freeFrom - total)} more for free delivery`}</span>
              <i><motion.b initial={false} animate={{ scaleX: Math.min(1, total / settings.freeFrom) }} /></i>
            </div>
          )}
          <p><span>Subtotal</span><b className="price">{taka(total)}</b></p>
          <small>{blocked ? "Fix or remove the marked pieces to check out." : "Delivery is added at checkout."}</small>
          {blocked || !ready.length ? <button className="btn btn-accent" disabled>Go to checkout</button> : <Link className="btn btn-accent" href="/checkout" onClick={close}>Go to checkout</Link>}
        </div>
      )}
    </Sheet>
  );
}
