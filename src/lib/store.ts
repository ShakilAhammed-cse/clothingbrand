"use client";
import { useMemo, useSyncExternalStore } from "react";
import { left, type Product } from "@/data/products";
import { useShop } from "./shop";

export type Line = { slug: string; size: string; color: string; qty: number };
type State = { cart: Line[]; saved: string[] };

const KEY = "hobe-store-v1";
export const MAX_QTY = 10;
const empty: State = { cart: [], saved: [] };
let state = empty;
let loaded = false;
const listeners = new Set<() => void>();

/** Stored data can be old or edited by hand, so keep only lines with the right shape. */
function read(): State {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
    const cart = (Array.isArray(raw?.cart) ? raw.cart : []).filter((l: Line) =>
      typeof l?.slug === "string" && typeof l.size === "string" && typeof l.color === "string" && Number.isInteger(l.qty) && l.qty > 0 && l.qty <= MAX_QTY);
    const saved = (Array.isArray(raw?.saved) ? raw.saved : []).filter((s: unknown) => typeof s === "string");
    return { cart, saved };
  } catch {
    return empty;
  }
}

function emit() { listeners.forEach((l) => l()); }

function set(next: State) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: keep in memory */ }
  emit();
}

function onStorage(e: StorageEvent) {
  if (e.key === KEY) { state = read(); emit(); }
}

function subscribe(l: () => void) {
  if (!listeners.size) window.addEventListener("storage", onStorage);
  listeners.add(l);
  return () => {
    listeners.delete(l);
    if (!listeners.size) window.removeEventListener("storage", onStorage);
  };
}

function snapshot() {
  if (!loaded) { state = read(); loaded = true; }
  return state;
}

export const useStore = () => useSyncExternalStore(subscribe, snapshot, () => empty);

export const lineKey = (l: Pick<Line, "slug" | "size" | "color">) => `${l.slug}|${l.size}|${l.color}`;

export function addLine(line: Line) {
  const { cart, saved } = snapshot();
  const key = lineKey(line);
  const found = cart.some((l) => lineKey(l) === key);
  set({
    saved,
    cart: found
      ? cart.map((l) => (lineKey(l) === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + line.qty) } : l))
      : [...cart, line],
  });
}

/** Puts a removed line back where it was. */
export function restoreLine(line: Line, index: number) {
  const { cart, saved } = snapshot();
  if (cart.some((l) => lineKey(l) === lineKey(line))) return;
  set({ saved, cart: [...cart.slice(0, index), { slug: line.slug, size: line.size, color: line.color, qty: line.qty }, ...cart.slice(index)] });
}

export function setQty(key: string, qty: number) {
  const { cart, saved } = snapshot();
  set({
    saved,
    cart: qty < 1
      ? cart.filter((l) => lineKey(l) !== key)
      : cart.map((l) => (lineKey(l) === key ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)),
  });
}

export const clearCart = () => set({ ...snapshot(), cart: [] });

export function toggleSaved(slug: string) {
  const { cart, saved } = snapshot();
  set({ cart, saved: saved.includes(slug) ? saved.filter((s) => s !== slug) : [...saved, slug] });
}

export type CartLine = Line & {
  key: string;
  product?: Product;
  /** The most this line can hold: what is left after other colours of the same size in the bag. */
  max: number;
  /** Why the line cannot be ordered. Empty when it is fine. */
  problem: string;
};

/** The bag matched against the live shop: current prices, stock and products that have left. */
export function useCart() {
  const { cart } = useStore();
  const { bySlug } = useShop();
  return useMemo(() => {
    const lines: CartLine[] = cart.map((l) => {
      const key = lineKey(l);
      const product = bySlug(l.slug);
      if (!product || !product.sizes.includes(l.size) || !(product.colors as string[]).includes(l.color)) return { ...l, key, product, max: 0, problem: "Not in the shop any more" };
      const others = cart.reduce((n, o) => (o.slug === l.slug && o.size === l.size && o.color !== l.color ? n + o.qty : n), 0);
      const here = left(product, l.size);
      const max = Math.max(0, Math.min(MAX_QTY, here - others));
      const problem = here === 0 ? "Sold out" : l.qty > max ? `Only ${here} left in this size` : "";
      return { ...l, key, product, max, problem };
    });
    const ready = lines.filter((l) => !l.problem);
    return {
      lines, ready,
      blocked: lines.length > ready.length,
      count: cart.reduce((n, l) => n + l.qty, 0),
      total: ready.reduce((n, l) => n + l.product!.price * l.qty, 0),
    };
  }, [cart, bySlug]);
}

/** How many of this size are in the bag already, in any colour. */
export const inBag = (cart: Line[], slug: string, size: string) => cart.reduce((n, l) => (l.slug === slug && l.size === size ? n + l.qty : n), 0);
