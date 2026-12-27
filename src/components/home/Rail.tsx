"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/data/products";
import { ProductCard } from "../ProductCard";

/** Desktop: the page holds still while the rail travels sideways. Touch and reduced motion: a normal swipe row. */
export function Rail({ items }: { items: Product[] }) {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -travel]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const wide = window.matchMedia("(min-width: 900px) and (min-height: 620px) and (hover: hover)");
    const measure = () => setTravel(wide.matches && !still ? Math.max(0, el.scrollWidth - document.documentElement.clientWidth) : 0);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.documentElement);
    return () => ro.disconnect();
  }, [still]);

  /** Tabbing to a card that is off screen scrolls the page to where that card is visible. */
  const reveal = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!travel || !ref.current || !(e.target as HTMLElement).matches(":focus-visible")) return;
    const card = (e.target as HTMLElement).closest<HTMLElement>(".rail-item");
    if (!card) return;
    const wanted = Math.min(travel, Math.max(0, card.offsetLeft - window.innerWidth / 3));
    window.scrollTo({ top: ref.current.offsetTop + wanted });
  };

  return (
    <section ref={ref} className="rail" data-pinned={travel > 0} style={travel ? { height: `calc(100vh + ${travel}px)` } : undefined} aria-labelledby="rail-title">
      <div className="rail-stick">
        <div className="rail-head">
          <h2 id="rail-title" className="title">New on the rail</h2>
          <Link className="text-link" href="/shop">See everything <ArrowRight /></Link>
        </div>
        <motion.div className="rail-track" ref={track} style={{ x }} onFocus={reveal}>
          {items.map((p) => <div className="rail-item" key={p.slug}><ProductCard product={p} /></div>)}
        </motion.div>
        {travel > 0 && <div className="rail-bar"><motion.i style={{ scaleX: scrollYProgress }} /></div>}
      </div>
    </section>
  );
}
