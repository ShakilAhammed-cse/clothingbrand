"use client";
import { createContext, useContext, useMemo } from "react";
import type { Product } from "@/data/products";
import type { Settings } from "@/data/site";

type Shop = { products: Product[]; settings: Settings; bySlug: (slug: string) => Product | undefined };
const Ctx = createContext<Shop | null>(null);

/** Gives every part of the page the live products and shop details from the database. */
export function ShopProvider({ products, settings, children }: { products: Product[]; settings: Settings; children: React.ReactNode }) {
  const value = useMemo(() => {
    const map = new Map(products.map((p) => [p.slug, p]));
    return { products, settings, bySlug: (slug: string) => map.get(slug) };
  }, [products, settings]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useShop() {
  const shop = useContext(Ctx);
  if (!shop) throw new Error("useShop needs ShopProvider");
  return shop;
}
