import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { ProductView } from "@/components/ProductView";
import { departments, soldOut } from "@/data/products";
import { site } from "@/data/site";
import { siteUrl } from "@/lib/url";
import { liveProducts } from "@/server/shop";

export const generateStaticParams = async () => (await liveProducts()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = (await liveProducts()).find((x) => x.slug === slug);
  return p ? { title: p.name, description: p.description, openGraph: { title: p.name, description: p.description, images: p.images.slice(0, 1) } } : {};
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const products = await liveProducts();
  const p = products.find((x) => x.slug === slug);
  if (!p) notFound();
  const dept = departments.find((d) => d.id === p.departments[0])!;
  const related = products
    .filter((o) => o.slug !== p.slug && o.departments.some((d) => p.departments.includes(d)))
    .sort((a, b) => Number(a.type === p.type) - Number(b.type === p.type))
    .slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description, sku: p.slug,
    image: p.images.map((i) => siteUrl + i), brand: { "@type": "Brand", name: site.name },
    offers: { "@type": "Offer", price: p.price, priceCurrency: "BDT", availability: `https://schema.org/${soldOut(p) ? "OutOfStock" : "InStock"}`, url: `${siteUrl}/product/${p.slug}` },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/shop">Shop</Link><span aria-hidden>/</span><Link href={`/shop?dept=${dept.id}`}>{dept.label}</Link><span aria-hidden>/</span><span aria-current="page">{p.name}</span></nav>
      <ProductView product={p} />
      {related.length > 0 && <section className="section">
        <h2 className="title">Wear it with</h2>
        <div className="grid related">{related.map((r) => <ProductCard key={r.slug} product={r} />)}</div>
      </section>}
    </>
  );
}
