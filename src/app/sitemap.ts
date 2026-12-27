import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/url";
import { liveProducts } from "@/server/shop";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await liveProducts();
  return ["", "/shop", "/about", "/contact", ...products.map((p) => `/product/${p.slug}`)].map((path) => ({ url: siteUrl + path }));
}
