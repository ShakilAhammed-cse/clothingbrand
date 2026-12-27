import Link from "next/link";
import { ProductMedia } from "@/components/ProductMedia";
import { departments, soldOut } from "@/data/products";
import { taka } from "@/lib/format";
import { requireAdmin } from "@/server/auth";
import { allProducts } from "@/server/shop";

export const metadata = { title: "Products" };

export default async function Products({ searchParams }: PageProps<"/admin/products">) {
  await requireAdmin();
  const { q } = await searchParams;
  const find = typeof q === "string" ? q.trim().toLowerCase() : "";
  const all = await allProducts();
  const list = all.filter((p) => !find || `${p.name} ${p.type} ${p.colors.join(" ")}`.toLowerCase().includes(find));
  return (
    <>
      <header className="page-head"><h1>Products</h1>
        <form className="find" action="/admin/products"><input type="search" name="q" defaultValue={find} aria-label="Find a product" placeholder="Name, type or colour" /><button className="btn btn-line">Find</button></form>
        <Link className="btn btn-accent" href="/admin/products/new">Add product</Link>
      </header>
      <section className="box">
        {!list.length && <p className="quiet">{all.length ? "No product matches this." : "The shop is empty. Add your first product."}</p>}
        <ul className="product-list">
          {list.map((p) => {
            const counted = Object.values(p.stock);
            const state = !p.active ? "Hidden" : soldOut(p) ? "Sold out" : "In the shop";
            return (
              <li key={p.slug}><Link href={`/admin/products/${p.slug}`}>
                <span className="thumb"><ProductMedia product={p} sizes="56px" /></span>
                <span><b>{p.name}</b><small>{p.type}, {departments.filter((d) => p.departments.includes(d.id)).map((d) => d.label.toLowerCase()).join(" and ")}</small></span>
                <span><small>{counted.length ? `${counted.reduce((a, b) => a + b, 0)} in stock` : "Stock not counted"}</small>{p.featured && <small>Home page gallery</small>}</span>
                <span className="status" data-s={state === "In the shop" ? "delivered" : "cancelled"}>{state}</span>
                <b className="price">{taka(p.price)}</b>
              </Link></li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
