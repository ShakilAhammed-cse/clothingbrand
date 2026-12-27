"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { taka } from "@/lib/format";
import { useShop } from "@/lib/shop";

const stepsOf = (dhaka: number, outside: number) => [
  { t: "Pick your size", d: "Choose the size and colour on the product page and add it to your bag." },
  { t: "Leave your number", d: "Name, phone and address are all we ask for. You do not need an account." },
  { t: "Pay at the door", d: `Cash on delivery. Delivery is ${taka(dhaka)} inside Dhaka and ${taka(outside)} outside.` },
];

export function Steps() {
  const { settings } = useShop();
  const steps = stepsOf(settings.feeDhaka, settings.feeOutside);
  return (
    <section className="section steps-section">
      <div className="steps-head">
        <h2 className="title">Ordering takes about a minute</h2>
        <Link className="btn btn-ink" href="/shop">Start shopping</Link>
      </div>
      <ol className="steps">
        {steps.map((s, i) => (
          <motion.li key={s.t} initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}>
            <span className="step-n">{i + 1}</span><h3>{s.t}</h3><p>{s.d}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
