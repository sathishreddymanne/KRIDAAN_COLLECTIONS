import type { ProductSummary } from "@/types/catalog";
import { discountPercent } from "@/lib/format";

export type SortKey = "featured" | "newest" | "price-asc" | "price-desc" | "discount";
export interface CatalogParams {
  q: string;
  category: string;
  sort: SortKey;
  /** price range in rupees; null = no limit */
  min: number | null;
  max: number | null;
  /** minimum discount in %, null = any */
  off: number | null;
  stock: boolean;
  fabric: string[];
  color: string[];
  occasion: string[];
}

export const SORTS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Recommended" },
  { key: "newest", label: "Newest first" },
  { key: "price-asc", label: "Price: Low to High" },
  { key: "price-desc", label: "Price: High to Low" },
  { key: "discount", label: "Biggest discount" },
];

/** Normalise a query: lower-case, strip punctuation, simple singularisation. */
export function tokenize(q: string): string[] {
  return q
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => (t.length > 3 && t.endsWith("s") ? t.slice(0, -1) : t));
}

function featuredScore(p: ProductSummary): number {
  return (p.availability === "out_of_stock" ? -100 : 0) + (p.isFeatured ? 4 : 0) + (p.isTrending ? 2 : 0) + (p.isBestSeller ? 1 : 0);
}

export function filterProducts(products: ProductSummary[], params: CatalogParams): ProductSummary[] {
  const tokens = tokenize(params.q);
  const list = products.filter(
    (p) =>
      (!params.category || p.categoryPath.includes(params.category)) &&
      (!params.stock || p.availability !== "out_of_stock") &&
      (params.min == null || p.price >= params.min) &&
      (params.max == null || p.price <= params.max) &&
      (params.off == null || discountPercent(p.price, p.originalPrice) >= params.off) &&
      (!params.fabric.length || (p.fabric != null && params.fabric.includes(p.fabric))) &&
      (!params.color.length || p.colors.some((c) => params.color.includes(c))) &&
      (!params.occasion.length || p.occasions.some((o) => params.occasion.includes(o))) &&
      tokens.every((t) => p.searchText.includes(t)),
  );
  // keep the incoming (merchandised) order as the tie-breaker
  const order = new Map(products.map((p, i) => [p.id, i]));
  const tie = (a: ProductSummary, b: ProductSummary) => order.get(a.id)! - order.get(b.id)!;
  switch (params.sort) {
    case "newest":
      return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || tie(a, b));
    case "price-asc":
      return list.sort((a, b) => a.price - b.price || tie(a, b));
    case "price-desc":
      return list.sort((a, b) => b.price - a.price || tie(a, b));
    case "discount":
      return list.sort((a, b) => discountPercent(b.price, b.originalPrice) - discountPercent(a.price, a.originalPrice) || tie(a, b));
    default:
      return list.sort((a, b) => featuredScore(b) - featuredScore(a) || tie(a, b));
  }
}
