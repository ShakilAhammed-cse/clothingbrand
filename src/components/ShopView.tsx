"use client";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { colorHex, departments, type Color } from "@/data/products";
import { filterProducts } from "@/lib/search";
import { useShop } from "@/lib/shop";
import { ProductCard } from "./ProductCard";

export function ShopView() {
  const { products } = useShop();
  const types = [...new Set(products.map((p) => p.type))];
  const colors = (Object.keys(colorHex) as Color[]).filter((c) => products.some((p) => p.colors.includes(c)));
  const params = useSearchParams();
  const get = (k: string) => params.get(k);
  const dept = get("dept");
  const list = filterProducts(products, { dept, type: get("type"), size: get("size"), color: get("color"), sort: get("sort") });
  const inDept = filterProducts(products, { dept });
  const sizes = [...new Set(inDept.flatMap((p) => p.sizes))];
  const active = ["type", "size", "color"].filter((k) => get(k));

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) { if (v) next.set(k, v); else next.delete(k); }
    const s = next.toString();
    window.history.replaceState(null, "", s ? `/shop?${s}` : "/shop");
  };
  const toggle = (k: string, v: string) => update({ [k]: get(k) === v ? null : v });

  const heading = departments.find((d) => d.id === dept)?.label ?? "Everything";

  return (
    <div className="shop">
      <header className="shop-head">
        <h1>{heading}</h1>
        <div className="tabs" role="group" aria-label="Department">
          {[{ id: "", label: "All" }, ...departments].map((d) => {
            const on = (dept ?? "") === d.id;
            return (
              <button key={d.id} aria-pressed={on} onClick={() => update({ dept: d.id || null, size: null })}>
                {on && <motion.i layoutId="tab" transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} />}<span>{d.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <div className="filters">
        <label>Type
          <select value={get("type") ?? ""} onChange={(e) => update({ type: e.target.value || null })}>
            <option value="">All types</option>{types.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label>Size
          <select value={get("size") ?? ""} onChange={(e) => update({ size: e.target.value || null })}>
            <option value="">All sizes</option>{sizes.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <div className="filter-colors" role="group" aria-label="Colour">
          {colors.map((c) => <button key={c} className="swatch" style={{ background: colorHex[c] }} aria-label={c} title={c} aria-pressed={get("color") === c} onClick={() => toggle("color", c)} />)}
        </div>
        <label className="sort">Sort
          <select value={get("sort") ?? ""} onChange={(e) => update({ sort: e.target.value || null })}>
            <option value="">Featured</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option>
          </select>
        </label>
      </div>

      <div className="result-line">
        <p aria-live="polite">{list.length} {list.length === 1 ? "piece" : "pieces"}</p>
        {active.map((k) => <button key={k} className="chip" onClick={() => update({ [k]: null })} aria-label={`Remove filter ${get(k)}`}>{get(k)} <X /></button>)}
      </div>

      <div className="grid">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p, i) => (
            <motion.div key={p.slug} layout initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94, pointerEvents: "none" }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
              <ProductCard product={p} priority={i < 4} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {!list.length && (
        <div className="empty"><p>Nothing matches all of those together.</p>
          <button className="btn btn-ink" onClick={() => update({ type: null, size: null, color: null })}>Clear filters</button></div>
      )}
    </div>
  );
}
