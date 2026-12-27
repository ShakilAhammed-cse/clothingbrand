"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { departments } from "@/data/products";
import { site } from "@/data/site";
import { useCart, useStore } from "@/lib/store";
import { useUi } from "@/lib/ui";
import { Sheet } from "./Sheet";

const pages = [
  ...departments.map((d) => ({ href: `/shop?dept=${d.id}`, label: d.label })),
  { href: "/shop", label: "Shop all" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const { panel, open } = useUi();
  const { saved } = useStore();
  const { count } = useCart();
  const path = usePathname();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setSolid(y > 24);
    if (Math.abs(y - prev) > 4) setHidden(y > prev && y > 320);
  });

  return (
    <>
      <header className="header" data-hidden={hidden} data-solid={solid} data-home={path === "/"}>
        <button className="icon-btn only-small" onClick={() => open("menu")} aria-label="Open menu"><Menu /></button>
        <Link href="/" className="wordmark" aria-label="Hobe, home">
          <span>{site.name}</span><span lang="bn" aria-hidden>{site.bangla}</span>
        </Link>
        <nav className="nav" aria-label="Main">
          {pages.map((p) => <Link key={p.href} href={p.href} aria-current={path === p.href ? "page" : undefined}>{p.label}</Link>)}
        </nav>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => open("search")} aria-label="Search"><Search /></button>
          <Link className="icon-btn" href="/saved" aria-label={`Saved items, ${saved.length}`}>
            <Heart />{saved.length > 0 && <i className="dot" />}
          </Link>
          <button className="bag-btn" id="bag" onClick={() => open("cart")} aria-label={`Open bag, ${count} items`}>
            <ShoppingBag />
            <span className="bag-count">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.b key={count} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.25 }}>{count}</motion.b>
              </AnimatePresence>
            </span>
          </button>
        </div>
      </header>
      <Sheet open={panel === "menu"} onClose={() => open(null)} title="Menu" side="left">
        <nav className="menu-links" aria-label="Menu">
          {[...pages, { href: "/track", label: "Track order" }].map((p, i) => (
            <Link key={p.href} href={p.href} style={{ "--i": i } as React.CSSProperties} onClick={() => open(null)}>{p.label}</Link>
          ))}
        </nav>
      </Sheet>
    </>
  );
}
