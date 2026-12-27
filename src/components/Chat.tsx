"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, MessageCircle, X } from "lucide-react";
import { left } from "@/data/products";
import { taka } from "@/lib/format";
import { post } from "@/lib/post";
import type { Query } from "@/lib/search";
import { useShop } from "@/lib/shop";
import { addLine, inBag, MAX_QTY, useStore } from "@/lib/store";
import { ProductMedia } from "./ProductMedia";

type Msg = { from: "me" | "shop"; text: string; products?: string[]; size?: string };
const starters = ["Black hoodie, size L", "1500 takar moddhe ki ache?", "ডেলিভারি কত?"];

export function Chat() {
  const { bySlug } = useShop();
  const { cart } = useStore();
  const query = useRef<Query>(undefined);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<Msg[]>([{ from: "shop", text: "Tell me a colour, a size or a budget. English or Bangla, both work." }]);
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const path = usePathname();

  useEffect(() => { const box = end.current; box?.scrollTo({ top: box.scrollHeight, behavior: "smooth" }); }, [log, busy]);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  useEffect(() => { setOpen(false); }, [path]);

  const send = async (message: string) => {
    if (!message.trim() || busy) return;
    setLog((l) => [...l, { from: "me", text: message.trim() }]);
    setBusy(true);
    const res = await post<{ reply: string; products: string[]; query?: Query; size?: string }>("/api/chat", { message, query: query.current, history: log.slice(1).map(({ from, text }) => ({ from, text })) });
    if (res.data?.query) query.current = res.data.query;
    setBusy(false);
    setLog((l) => [...l, res.error !== undefined ? { from: "shop", text: res.error } : { from: "shop", text: res.data.reply, products: res.data.products, size: res.data.size }]);
  };
  const close = () => { setOpen(false); toggle.current?.focus(); };

  if (path === "/checkout") return null;
  return (
    <div className="chat" data-product={path.startsWith("/product/")}>
      <AnimatePresence>
        {open && (
          <motion.section className="chat-box" aria-label="Shop assistant" data-lenis-prevent onKeyDown={(e) => { if (e.key === "Escape") close(); }}
            initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.97 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
            <header><h2>Ask the shop</h2><button className="icon-btn" onClick={close} aria-label="Close chat"><X /></button></header>
            <div className="chat-log" ref={end} role="log">
              {log.map((m, i) => (
                <motion.div key={i} className={`msg msg-${m.from}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                  <p>{m.text}</p>
                  {m.products?.map((s) => { const p = bySlug(s); if (!p) return null;
                    const size = m.size && p.sizes.includes(m.size) ? m.size : "";
                    const room = size ? Math.min(MAX_QTY, left(p, size)) - inBag(cart, s, size) : 0;
                    return (
                    <div key={s} className="msg-item"><Link href={`/product/${s}`} className="msg-product"><span className="thumb"><ProductMedia product={p} sizes="56px" /></span><span>{p.name}<b className="price">{taka(p.price)}</b></span></Link>{size && <button disabled={room < 1} onClick={() => addLine({ slug: s, size, color: p.colors.find((c) => query.current?.tokens.includes(c.toLowerCase())) ?? p.colors[0], qty: 1 })}>{inBag(cart, s, size) ? `In bag: ${inBag(cart, s, size)}` : `Add ${size}`}</button>}</div>
                  ); })}
                </motion.div>
              ))}
              {busy && <div className="msg msg-shop"><p>Looking</p></div>}
              {log.length === 1 && <div className="starters">{starters.map((s) => <button key={s} onClick={() => send(s)}>{s}</button>)}</div>}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget; const v = String(new FormData(f).get("q") ?? ""); if (busy) return; f.reset(); send(v); }}>
              <input ref={input} name="q" aria-label="Your question" placeholder="Type a question" maxLength={300} autoComplete="off" />
              <button aria-label="Send" disabled={busy}><ArrowUp /></button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
      <button className="chat-toggle" ref={toggle} aria-expanded={open} aria-label={open ? "Close shop assistant" : "Open shop assistant"} onClick={() => setOpen((o) => !o)}>{open ? <X /> : <MessageCircle />}</button>
    </div>
  );
}
