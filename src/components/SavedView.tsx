"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useShop } from "@/lib/shop";
import { useStore } from "@/lib/store";
import { ProductCard } from "./ProductCard";

export function SavedView() {
  const { saved } = useStore();
  const { products } = useShop();
  const list = products.filter((p) => saved.includes(p.slug));
  return (
    <div className="shop">
      <header className="shop-head"><h1>Saved</h1></header>
      <div className="grid">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p) => <motion.div key={p.slug} layout exit={{ opacity: 0, scale: 0.94, pointerEvents: "none" }} transition={{ duration: 0.4 }}><ProductCard product={p} /></motion.div>)}
        </AnimatePresence>
      </div>
      {!list.length && <div className="empty"><p>Tap the heart on anything you like and it will wait for you here.</p><Link className="btn btn-ink" href="/shop">Browse the shop</Link></div>}
    </div>
  );
}
