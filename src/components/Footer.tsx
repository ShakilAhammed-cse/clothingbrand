"use client";
import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { site } from "@/data/site";
import { useShop } from "@/lib/shop";
import { waLink } from "@/lib/url";

export function Footer() {
  const { settings } = useShop();
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const width = useTransform(scrollYProgress, [0, 1], still ? [125, 125] : [75, 125]);
  const fontVariationSettings = useTransform(width, (w) => `"wdth" ${w}`);
  const contact = [
    settings.phone && { href: `tel:${settings.phone}`, label: settings.phone },
    settings.whatsapp && { href: waLink(settings.whatsapp), label: "WhatsApp" },
    settings.email && { href: `mailto:${settings.email}`, label: settings.email },
    settings.facebook && { href: settings.facebook, label: "Facebook" },
    settings.instagram && { href: settings.instagram, label: "Instagram" },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <footer className="footer" ref={ref}>
      <div className="footer-top">
        <p className="footer-line">Not sure about a size or colour? Ask before you order.</p>
        <div className="footer-cols">
          <nav aria-label="Shop"><h2>Shop</h2><Link href="/shop?dept=women">Women</Link><Link href="/shop?dept=men">Men</Link><Link href="/shop?dept=kids">Kids</Link><Link href="/shop">Everything</Link></nav>
          <nav aria-label="Help"><h2>Help</h2><Link href="/track">Track order</Link><Link href="/contact">Contact</Link><Link href="/contact#delivery">Delivery</Link><Link href="/about">About</Link><Link href="/saved">Saved</Link></nav>
          {contact.length > 0 && <nav aria-label="Reach us"><h2>Reach us</h2>{contact.map((c) => <a key={c.href} href={c.href}>{c.label}</a>)}</nav>}
        </div>
      </div>
      <motion.div className="footer-mark" style={{ fontVariationSettings }} aria-hidden>{site.name}</motion.div>
      <p className="footer-legal">© {new Date().getFullYear()} {site.name}{settings.address && `, ${settings.address}`}</p>
    </footer>
  );
}
