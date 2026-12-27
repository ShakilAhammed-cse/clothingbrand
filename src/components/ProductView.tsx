"use client";
import { useRef, useState, ViewTransition } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { Heart } from "lucide-react";
import { colorHex, left, soldOut, type Product } from "@/data/products";
import { flyToBag } from "@/lib/fly";
import { taka } from "@/lib/format";
import { addLine, inBag, MAX_QTY, toggleSaved, useStore } from "@/lib/store";
import { useShop } from "@/lib/shop";
import { useUi } from "@/lib/ui";
import { ProductMedia } from "./ProductMedia";
import { Qty } from "./Qty";

export function ProductView({ product: p }: { product: Product }) {
  const { saved, cart } = useStore();
  const { settings } = useShop();
  const { open } = useUi();
  const [color, setColor] = useState<string>(p.colors[0]);
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [shot, setShot] = useState(0);
  const [missing, setMissing] = useState(false);
  const [added, setAdded] = useState(false);
  const media = useRef<HTMLDivElement>(null);
  const sizesRef = useRef<HTMLFieldSetElement>(null);
  const buy = useRef<HTMLDivElement>(null);
  const buyVisible = useInView(buy, { initial: true });
  const isSaved = saved.includes(p.slug);

  const gone = soldOut(p);
  const here = size ? left(p, size) : Infinity;
  const room = size ? Math.max(0, Math.min(MAX_QTY, here) - inBag(cart, p.slug, size)) : MAX_QTY;
  const amount = Math.max(1, Math.min(qty, room));
  const stop = gone || (Boolean(size) && room === 0);

  const add = () => {
    if (stop) return;
    if (!size) {
      setMissing(true);
      sizesRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      sizesRef.current?.querySelector("input")?.focus({ preventScroll: true });
      return;
    }
    addLine({ slug: p.slug, size, color, qty: amount });
    setQty(1);
    flyToBag(media.current);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const label = added
    ? <motion.span key="done" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}><b lang="bn">হবে</b> It is in your bag</motion.span>
    : <motion.span key="add" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}>{gone ? "Sold out" : stop ? "All of these are in your bag" : `Add to bag, ${taka(p.price * amount)}`}</motion.span>;

  return (
    <div className="product">
      <div className="gallery">
        <ViewTransition name={`product-${p.slug}`} share="morph" default="none">
          <div className="gallery-main" ref={media}><ProductMedia product={p} color={color} index={shot} sizes="(max-width: 860px) 100vw, 640px" priority /></div>
        </ViewTransition>
        {p.images.length > 1 && (
          <div className="shots">{p.images.map((src, i) => (
            <button key={src} aria-pressed={i === shot} aria-label={`Photo ${i + 1}`} onClick={() => setShot(i)}><ProductMedia product={p} index={i} sizes="96px" /></button>
          ))}</div>
        )}
      </div>

      <div className="details">
        {p.question && <p className="details-q">{p.question} <b lang="bn">হবে</b></p>}
        <h1>{p.name}</h1>
        <p className="details-price price">{taka(p.price)}{p.oldPrice && <s>{taka(p.oldPrice)}</s>}</p>
        <p className="details-text">{p.description}</p>

        <fieldset>
          <legend>Colour: <b>{color}</b></legend>
          <div className="swatches">{p.colors.map((c) => (
            <label key={c} className="swatch-pick"><input type="radio" name="color" value={c} checked={c === color} onChange={() => setColor(c)} /><i style={{ background: colorHex[c] }} /><span className="sr">{c}</span></label>
          ))}</div>
        </fieldset>

        <fieldset ref={sizesRef} aria-describedby={missing ? "size-error" : undefined}>
          <legend>Size{size && <>: <b>{size}</b></>}</legend>
          <div className="sizes">{p.sizes.map((s) => (
            <label key={s} data-gone={left(p, s) === 0}><input type="radio" name="size" value={s} disabled={left(p, s) === 0} checked={s === size} onChange={() => { setSize(s); setMissing(false); }} /><span>{s}{left(p, s) === 0 && <em className="sr">, sold out</em>}</span></label>
          ))}</div>
          {here > 0 && here <= 5 && <p className="few">Only {here} left in this size</p>}
          {missing && <p className="error" id="size-error" role="alert">Pick a size first</p>}
        </fieldset>

        <div className="buy" ref={buy}>
          <Qty value={amount} min={1} max={Math.max(1, room)} onChange={setQty} label={p.name} />
          <button className="btn btn-accent buy-btn" disabled={stop && !added} onClick={add}><AnimatePresence mode="popLayout" initial={false}>{label}</AnimatePresence></button>
          <button className="save-inline" aria-pressed={isSaved} aria-label={isSaved ? "Remove from saved" : "Save for later"} onClick={() => toggleSaved(p.slug)}><Heart /></button>
        </div>
        <span className="sr" role="status">{added ? "Added to your bag" : ""}</span>
        {added && <button className="text-link view-bag" onClick={() => open("cart")}>View bag</button>}

        <dl className="facts">
          <div><dt>Payment</dt><dd>Cash on delivery</dd></div>
          <div><dt>Inside Dhaka</dt><dd>{taka(settings.feeDhaka)}</dd></div>
          <div><dt>Outside Dhaka</dt><dd>{taka(settings.feeOutside)}</dd></div>
          {settings.freeFrom > 0 && <div><dt>Free delivery from</dt><dd>{taka(settings.freeFrom)}</dd></div>}
        </dl>
      </div>

      <div className="buy-bar" data-show={!buyVisible} inert={buyVisible}>
        <div><b>{p.name}</b><span className="price">{taka(p.price * amount)}</span></div>
        <button className="btn btn-accent" disabled={stop} onClick={add}>{gone ? "Sold out" : size ? `Add size ${size}` : "Pick a size"}</button>
      </div>
    </div>
  );
}
