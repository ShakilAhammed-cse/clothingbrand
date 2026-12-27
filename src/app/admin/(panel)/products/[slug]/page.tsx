import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/server/auth";
import { allProducts } from "@/server/shop";

export const metadata = { title: "Edit product" };

export default async function EditProduct({ params }: PageProps<"/admin/products/[slug]">) {
  await requireAdmin();
  const { slug } = await params;
  const p = (await allProducts()).find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <>
      <Link className="back" href="/admin/products">All products</Link>
      <header className="page-head"><h1>{p.name}</h1>{p.active && <a className="text-link" href={`/product/${p.slug}`} target="_blank">See it in the shop</a>}</header>
      <ProductForm key={p.slug} product={p} />
    </>
  );
}
