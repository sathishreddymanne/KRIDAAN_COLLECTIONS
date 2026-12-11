import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";
import { categories, collections, getAllProducts } from "@/lib/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/shop", "/categories", "/about", "/contact"].map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly" as const, priority: p ? 0.6 : 1 }));
  return [
    ...staticRoutes,
    ...categories.map((c) => ({ url: `${SITE_URL}/category/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...collections.map((c) => ({ url: `${SITE_URL}/collections/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...getAllProducts().map((p) => ({
      url: `${SITE_URL}/product/${p.slug}`,
      lastModified: p.updatedAt || undefined,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
