import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Meaning } from "@/components/home/Meaning";
import { departments } from "@/data/products";
import { liveProducts } from "@/server/shop";

export const metadata: Metadata = { title: "About", description: "What the name Hobe means and what we sell." };

export default async function About() {
  const products = await liveProducts();
  return (
    <>
      <section className="about-hero">
        <h1>A clothes shop with one answer</h1>
        <div className="about-photo"><Image src="/products/denim-jacket.jpg" alt="Man in a light denim jacket" fill sizes="(max-width: 860px) 100vw, 420px" preload /></div>
      </section>
      <Meaning />
      <section className="section about-list">
        <h2 className="title">What we sell</h2>
        <ul>
          {departments.map((d) => {
            const list = products.filter((p) => p.departments.includes(d.id));
            return <li key={d.id}><Link href={`/shop?dept=${d.id}`}><span>{d.label}</span><small>{[...new Set(list.map((p) => p.type))].join(", ")}</small><ArrowRight /></Link></li>;
          })}
        </ul>
      </section>
    </>
  );
}
