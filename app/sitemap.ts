import type { MetadataRoute } from "next";
import { listProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.RB_BASE_URL || "http://localhost:3000";
  const staticPaths = ["", "/shop/men", "/shop/women", "/shop/kids", "/search", "/faq", "/returns", "/contact", "/size-guide", "/track"];
  return [
    ...staticPaths.map((path) => ({ url: `${base}${path || "/"}` })),
    ...listProducts().map((product) => ({ url: `${base}/product/${product.slug}` })),
  ];
}
