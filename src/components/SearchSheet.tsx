"use client";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { taka } from "@/lib/format";
import { findProducts, parse } from "@/lib/search";
import { useShop } from "@/lib/shop";
import { useUi } from "@/lib/ui";
import { ProductMedia } from "./ProductMedia";
import { Sheet } from "./Sheet";

export function SearchSheet() {
  const { panel, open } = useUi();
  const { products } = useShop();
  const [q, setQ] = useState("");
  const query = useDeferredValue(q.trim());
  const found = query ? findProducts(products, parse(query)) : products.slice(0, 6);
  const close = () => open(null);
  return (
    <Sheet open={panel === "search"} onClose={close} title="Search" side="top">
      <div className="search">
        <label className="sr" htmlFor="search-input">Search products</label>
        <input id="search-input" type="search" autoFocus autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Black hoodie under 2000" />
        <p aria-live="polite">{query ? (found.length ? `${found.length} found` : "No match. Try a colour, a size or a price.") : "A few to start with"}</p>
        <ul>
          {found.map((p) => (
            <li key={p.slug}><Link href={`/product/${p.slug}`} onClick={close}>
              <span className="thumb"><ProductMedia product={p} sizes="180px" /></span><span>{p.name}</span><span className="price">{taka(p.price)}</span>
            </Link></li>
          ))}
        </ul>
      </div>
    </Sheet>
  );
}
