"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";

const text = "In Bangla, হবে is the answer when someone asks if it can be done. It is what you say before a big day, and what you should feel when you get dressed for one.";

function Word({ children, p, range }: { children: string; p: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(p, range, [0.22, 1]);
  return <><motion.span style={{ opacity }} className={children === "হবে" ? "mark" : undefined}>{children}</motion.span>{" "}</>;
}

export function Meaning() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  return (
    <section className="meaning">
      <p ref={ref}>{words.map((w, i) => <Word key={i} p={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>)}</p>
    </section>
  );
}
