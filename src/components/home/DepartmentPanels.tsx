"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { departments } from "@/data/products";
import { useShop } from "@/lib/shop";

export function DepartmentPanels() {
  const { products } = useShop();
  const groups = departments.map((d) => { const list = products.filter((p) => p.departments.includes(d.id)); return { ...d, count: list.length, photo: list.find((p) => p.images.length)?.images[0] }; }).filter((d) => d.count);
  if (!groups.length) return null;
  return (
    <section className="section" aria-labelledby="dept-title">
      <h2 id="dept-title" className="title">Who are you shopping for?</h2>
      <div className="panels">
        {groups.map((d, i) => (
          <motion.div key={d.id} className="panel" initial={{ opacity: 0, y: 48 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.7, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}>
            <Link href={`/shop?dept=${d.id}`}>
              {d.photo && <Image src={d.photo} alt="" fill sizes="(max-width: 800px) 100vw, 50vw" />}
              <span className="panel-label"><span>{d.label}</span><small>{d.count} {d.count === 1 ? "piece" : "pieces"}</small><ArrowUpRight /></span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
