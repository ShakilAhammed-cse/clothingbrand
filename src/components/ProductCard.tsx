"use client";
import Link from "next/link";
import { useRef, useState, ViewTransition } from "react";
import { Heart } from "lucide-react";
import { colorHex, left, soldOut, type Product } from "@/data/products";
import { flyToBag } from "@/lib/fly";
import { taka } from "@/lib/format";
import { addLine, inBag, MAX_QTY, toggleSaved, useStore } from "@/lib/store";
import { ProductMedia } from "./ProductMedia";

export function ProductCard({ product: p, priority }: { product: Product; priority?: boolean }) {
  const { saved, cart } = useStore();
  const isSaved = saved.includes(p.slug);
  const [color, setColor] = useState<string>(p.colors[0]);
  const [added, setAdded] = useState("");
  const gone = soldOut(p);
  const full = (s: string) => inBag(cart, p.slug, s) >= Math.min(MAX_QTY, left(p, s));
  const media = useRef<HTMLDivElement>(null);

  const quickAdd = (size: string) => {
    addLine({ slug: p.slug, size, color, qty: 1 });
    flyToBag(media.current);
    setAdded(size);
    setTimeout(() => setAdded(""), 1400);
  };

  return (
    <article className="card">
      <ViewTransition name={`product-${p.slug}`} share="morph" default="none">
        <div className="card-media" ref={media}><ProductMedia product={p} color={color} priority={priority} /></div>
      </ViewTransition>
      {gone ? <span className="badge">Sold out</span> : p.oldPrice ? <span className="badge badge-sale">Sale</span> : null}
      <button className="save-btn" aria-pressed={isSaved} aria-label={`${isSaved ? "Remove" : "Save"} ${p.name}`} onClick={() => toggleSaved(p.slug)}><Heart /></button>
      {!gone && <div className="quick" aria-label={`Quick add ${p.name}`} role="group">
        <span aria-live="polite">{added ? <><b lang="bn">হবে</b> {added} is in your bag</> : "Add a size"}</span>
        <div>{p.sizes.map((s) => <button key={s} disabled={full(s)} onClick={() => quickAdd(s)} aria-label={`Add size ${s}`}>{s}</button>)}</div>
      </div>}
      <div className="card-info">
        <h3><Link href={`/product/${p.slug}`}>{p.name}</Link></h3>
        <span className="price">{p.oldPrice && <s>{taka(p.oldPrice)}</s>}{taka(p.price)}</span>
        {p.colors.length > 1
          ? <div className="mini-swatches">{p.colors.map((c) => <button key={c} style={{ background: colorHex[c] }} aria-label={`Show in ${c}`} aria-pressed={c === color} onClick={() => setColor(c)} />)}</div>
          : <span className="card-q">{p.question}</span>}
      </div>
    </article>
  );
}
