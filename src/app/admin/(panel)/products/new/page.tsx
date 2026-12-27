import Link from "next/link";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/server/auth";

export const metadata = { title: "Add product" };

export default async function NewProduct() {
  await requireAdmin();
  return <><Link className="back" href="/admin/products">All products</Link><header className="page-head"><h1>Add product</h1></header><ProductForm /></>;
}
