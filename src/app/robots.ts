import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/url";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/checkout", "/saved", "/track"] }, sitemap: `${siteUrl}/sitemap.xml` };
}
