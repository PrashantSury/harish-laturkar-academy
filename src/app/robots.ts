import type { MetadataRoute } from "next";
import { allowIndexing, getSiteOrigin } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const origin = getSiteOrigin();
  if (!origin || !allowIndexing()) return { rules: { userAgent: "*", disallow: "/" } };

  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/admin/"] },
    sitemap: new URL("/sitemap.xml", origin).href,
  };
}