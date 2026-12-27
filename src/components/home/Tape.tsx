"use client";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useShop } from "@/lib/shop";

/** Two strips of questions that slide against each other as you scroll. */
export function Tape() {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const left = useTransform(p, [0, 1], still ? ["-10%", "-10%"] : ["0%", "-32%"]);
  const right = useTransform(p, [0, 1], still ? ["-10%", "-10%"] : ["-32%", "0%"]);
  const { products } = useShop();
  const asked = products.filter((p) => p.question).slice(0, 12);
  if (asked.length < 4) return <div ref={ref} />;
  const half = Math.ceil(asked.length / 2);
  /** Short lists repeat until the strip is wider than any screen. */
  const fill = <T,>(list: T[]) => Array.from({ length: 12 }, (_, i) => list[i % list.length]);
  const rows = [fill(asked.slice(0, half)), fill(asked.slice(half))];
  return (
    <div className="tape" ref={ref} aria-hidden>
      {rows.map((row, i) => (
        <motion.div key={i} className="tape-row" style={{ x: i ? right : left }}>
          {row.map((item, j) => <span key={j}>{item.question} <b lang="bn">হবে</b></span>)}
        </motion.div>
      ))}
    </div>
  );
}
