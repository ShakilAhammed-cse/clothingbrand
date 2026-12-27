"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { animate, motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import type { Product } from "@/data/products";
import { ProductMedia } from "../ProductMedia";

const CARDS = 16;
const STEP = 360 / CARDS;
const DRIFT = -3.2; // degrees per second

/** The visitor stands in the middle of a ring of clothes. It turns by itself, by dragging, by arrows and by keyboard. */
export function Hero({ items }: { items: Product[] }) {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const visible = useInView(ref);
  const [playing, setPlaying] = useState(true);
  const [width, setWidth] = useState(0);
  const turn = useMotionValue(0);
  const speed = useRef(0);
  const hover = useRef(false);
  const drag = useRef<{ x: number; last: number; at: number; moved: number } | null>(null);
  const moved = useRef(false);
  const glide = useRef<{ stop: () => void } | null>(null);

  // Pointer and scroll only tilt the view a little, so the ring feels like a real room.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const leanX = useSpring(useTransform(py, [-1, 1], [2.5, -2.5]), { stiffness: 60, damping: 18 });
  const leanY = useSpring(useTransform(px, [-1, 1], [-2.5, 2.5]), { stiffness: 60, damping: 18 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const sink = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [0, -14]);
  const rotateX = useTransform(() => leanX.get() + sink.get());
  const rotateY = useTransform(() => turn.get() + (still ? 0 : leanY.get()));

  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>(".ring-card");
    if (!el) return;
    const measure = () => setWidth(el.offsetWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The first look: the ring swings into place.
  useEffect(() => {
    if (still) return;
    const run = animate(turn, [70, 0], { duration: 1.9, ease: [0.16, 1, 0.3, 1] });
    glide.current = run;
    return () => run.stop();
  }, [still, turn]);

  useAnimationFrame((_, ms) => {
    if (!visible || drag.current) return;
    const dt = Math.min(ms, 50) / 1000;
    speed.current *= Math.exp(-2.6 * dt);
    const drift = playing && !still && !hover.current ? DRIFT : 0;
    const move = (drift + speed.current) * dt;
    if (Math.abs(move) > 0.0001) turn.set(turn.get() + move);
  });

  const goTo = (deg: number) => {
    speed.current = 0;
    glide.current?.stop();
    glide.current = animate(turn, deg, { duration: still ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] });
  };
  const stepBy = (n: number) => goTo((Math.round(turn.get() / STEP) - n) * STEP);
  const face = (i: number) => {
    const want = -i * STEP;
    goTo(want + Math.round((turn.get() - want) / 360) * 360);
  };

  const degPerPx = width ? STEP / (width * 1.06) : 0.05;
  const release = () => { drag.current = null; setTimeout(() => { moved.current = false; }, 0); };

  if (!items.length) return <section className="hero" ref={ref} />;
  return (
    <section className="hero" ref={ref} aria-label="Featured clothes" aria-roledescription="carousel"
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        if (e.pointerType === "mouse") { px.set(((e.clientX - box.left) / box.width) * 2 - 1); py.set(((e.clientY - box.top) / box.height) * 2 - 1); }
        const d = drag.current;
        if (!d) return;
        const step = e.clientX - d.last;
        const now = performance.now();
        d.moved += Math.abs(step);
        if (d.moved > 6 && !moved.current) { moved.current = true; e.currentTarget.setPointerCapture(e.pointerId); }
        turn.set(turn.get() + step * degPerPx);
        speed.current = speed.current * 0.6 + ((step * degPerPx) / Math.max(1, now - d.at)) * 1000 * 0.4;
        d.last = e.clientX;
        d.at = now;
      }}
      onPointerDown={(e) => {
        if (e.button || (e.target as HTMLElement).closest(".ring-controls")) return;
        glide.current?.stop();
        speed.current = 0;
        moved.current = false;
        drag.current = { x: e.clientX, last: e.clientX, at: performance.now(), moved: 0 };
      }}
      onPointerUp={release} onPointerCancel={release}
      onPointerEnter={(e) => { hover.current = e.pointerType === "mouse" && !!(e.target as HTMLElement).closest(".ring-card"); }}
      onPointerOver={(e) => { hover.current = e.pointerType === "mouse" && !!(e.target as HTMLElement).closest(".ring-card"); }}
      onPointerLeave={() => { hover.current = false; if (!moved.current) drag.current = null; px.set(0); py.set(0); }}
      onClickCapture={(e) => { if (moved.current) { e.preventDefault(); e.stopPropagation(); } }}>
      <div className="ring-view">
        <motion.div className="ring" style={{ rotateX }}>
          <motion.div className="ring" style={{ rotateY }}>
            {Array.from({ length: CARDS }, (_, i) => {
              const p = items[i % items.length];
              const copy = i >= items.length;
              return (
                <div className="ring-slot" key={i} style={{ "--a": `${i * STEP}deg` } as React.CSSProperties}>
                  <Link className="ring-card" href={`/product/${p.slug}`} draggable={false} aria-label={p.name} aria-hidden={copy || undefined} tabIndex={copy ? -1 : undefined}
                    style={{ "--d": `${Math.min(i, CARDS - i) * 90}ms` } as React.CSSProperties}
                    onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) face(i); }}>
                    <ProductMedia product={p} sizes="(max-width: 700px) 80vw, 560px" priority={i < 2 || i === CARDS - 1} />
                  </Link>
                </div>
              );
            })}
          </motion.div>
        </motion.div>
      </div>
      <div className="ring-controls">
        <button className="icon-btn" onClick={() => stepBy(-1)} aria-label="Previous piece"><ArrowLeft /></button>
        <button className="icon-btn" onClick={() => { setPlaying((v) => !v); speed.current = 0; }} aria-label={playing ? "Stop turning" : "Start turning"}>{playing ? <Pause /> : <Play />}</button>
        <button className="icon-btn" onClick={() => stepBy(1)} aria-label="Next piece"><ArrowRight /></button>
      </div>
    </section>
  );
}
