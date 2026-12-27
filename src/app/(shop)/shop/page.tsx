import type { Metadata } from "next";
import { ShopView } from "@/components/ShopView";

export const metadata: Metadata = { title: "Shop all clothes", description: "Filter by who it is for, type, size and colour." };

export default async function Shop({ searchParams }: PageProps<"/shop">) {
  await searchParams;
  return <ShopView />;
}
