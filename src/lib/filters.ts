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
  /** product opened from a search suggestion – shown first and highlighted */
  pick: string;
}

export const SORTS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Recommended" },
  { key: "newest", label: "Newest first" },
  { key: "price-asc", label: "Price: Low to High" },
  { key: "price-desc", label: "Price: High to Low" },
  { key: "discount", label: "Biggest discount" },
];

const singular = (t: string) => (t.length > 3 && t.endsWith("s") ? t.slice(0, -1) : t);

/** Other words shoppers use for the same thing. */
const SYNONYMS: Record<string, string> = {
  sari: "saree",
  sare: "saree",
  child: "kid",
  children: "kid",
  childrens: "kid",
  baby: "kid",
  kurta: "kurti",
};

/** Normalise a query: lower-case, strip punctuation, simple singularisation. */
export function tokenize(q: string): string[] {
  return q
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => SYNONYMS[t] ?? singular(t));
}

/* ---------- Spelling-tolerant matching ---------- */

/** Edit distance (with swapped letters counting as one edit); stops early once over `max`. */
function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length];
}

/** How many typos a word of this length may have. */
const allowedTypos = (len: number) => (len <= 3 ? 0 : len <= 7 ? 1 : 2);

/** Anything that can be searched: products, categories… */
interface Searchable {
  id: string;
  searchText: string;
}

const wordCache = new WeakMap<Searchable, string[]>();
function wordsOf(p: Searchable): string[] {
  let words = wordCache.get(p);
  if (!words) {
    words = [...new Set(p.searchText.split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1).map(singular))];
    wordCache.set(p, words);
  }
  return words;
}

/**
 * How well one search word matches a product: 3 = exact text, 2 = small typo,
 * 1 = a product word hidden inside the search word ("shkids" → "kids"), 0 = no match.
 */
function tokenScore(p: Searchable, t: string): number {
  if (p.searchText.includes(t)) return 3;
  const typos = allowedTypos(t.length);
  let best = 0;
  for (const w of wordsOf(p)) {
    // typo in the whole word ("sareee" → saree, "kanjipuram" → kanchipuram)
    if (typos && editDistance(t, w, typos) <= typos) return 2;
    // typo while still typing the start of a long word ("kanjip" → kanchipuram)
    if (t.length >= 5 && w.length > t.length && editDistance(t, w.slice(0, t.length), 1) <= 1) return 2;
    // extra letters stuck to a real word ("shkids" → kids, "silksaree" → silk)
    if (w.length >= 3 && t.length - w.length <= 4 && t.includes(w)) best = 1;
  }
  return best;
}

/** Relevance of a product for the search words: all words must match; null = not a match. */
function relevance(p: Searchable, tokens: string[], needAll: boolean): number | null {
  let total = 0;
  let hits = 0;
  for (const t of tokens) {
    const s = tokenScore(p, t);
    if (s) hits++;
    else if (needAll) return null;
    total += s;
  }
  return hits ? total : null;
}

function featuredScore(p: ProductSummary): number {
  return (p.availability === "out_of_stock" ? -100 : 0) + (p.isFeatured ? 4 : 0) + (p.isTrending ? 2 : 0) + (p.isBestSeller ? 1 : 0);
}

/**
 * Items matching the search text, best first (typos allowed). If nothing matches
 * every word, items matching any word are returned instead.
 */
export function rankBySearch<T extends Searchable>(items: T[], q: string): T[] {
  const tokens = tokenize(q);
  if (!tokens.length) return [];
  for (const needAll of [true, false]) {
    const scored = items
      .map((item, i) => ({ item, i, r: relevance(item, tokens, needAll) }))
      .filter((x): x is { item: T; i: number; r: number } => x.r != null);
    if (scored.length || tokens.length === 1) return scored.sort((a, b) => b.r - a.r || a.i - b.i).map((x) => x.item);
  }
  return [];
}

export function filterProducts(products: ProductSummary[], params: CatalogParams): ProductSummary[] {
  const tokens = tokenize(params.q);
  const filtered = products.filter(
    (p) =>
      (!params.category || p.categoryPath.includes(params.category)) &&
      (!params.stock || p.availability !== "out_of_stock") &&
      (params.min == null || p.price >= params.min) &&
      (params.max == null || p.price <= params.max) &&
      (params.off == null || discountPercent(p.price, p.originalPrice) >= params.off) &&
      (!params.fabric.length || (p.fabric != null && params.fabric.includes(p.fabric))) &&
      (!params.color.length || p.colors.some((c) => params.color.includes(c))) &&
      (!params.occasion.length || p.occasions.some((o) => params.occasion.includes(o))),
  );

  // Search: every word must match (typos allowed); if nothing does, show products matching any word.
  const score = new Map<string, number>();
  let list = filtered;
  if (tokens.length) {
    for (const needAll of [true, false]) {
      for (const p of filtered) {
        const r = relevance(p, tokens, needAll);
        if (r != null) score.set(p.id, r);
      }
      if (score.size || tokens.length === 1) break;
    }
    list = filtered.filter((p) => score.has(p.id));
  }
  // best matches first when sorted by "Recommended"
  const rel = (a: ProductSummary, b: ProductSummary) => (score.get(b.id) ?? 0) - (score.get(a.id) ?? 0);
  // keep the incoming (merchandised) order as the tie-breaker
  const order = new Map(products.map((p, i) => [p.id, i]));
  const tie = (a: ProductSummary, b: ProductSummary) => order.get(a.id)! - order.get(b.id)!;
  const sorted = sortList(list, params.sort, rel, tie);
  if (params.pick) {
    const i = sorted.findIndex((p) => p.id === params.pick);
    if (i > 0) sorted.unshift(...sorted.splice(i, 1));
  }
  return sorted;
}

type Cmp = (a: ProductSummary, b: ProductSummary) => number;
function sortList(list: ProductSummary[], sort: SortKey, rel: Cmp, tie: Cmp): ProductSummary[] {
  switch (sort) {
    case "newest":
      return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || tie(a, b));
    case "price-asc":
      return list.sort((a, b) => a.price - b.price || tie(a, b));
    case "price-desc":
      return list.sort((a, b) => b.price - a.price || tie(a, b));
    case "discount":
      return list.sort((a, b) => discountPercent(b.price, b.originalPrice) - discountPercent(a.price, a.originalPrice) || tie(a, b));
    default:
      return list.sort((a, b) => rel(a, b) || featuredScore(b) - featuredScore(a) || tie(a, b));
  }
}

/** Shown on the search screen before the shopper types. */
export const POPULAR_SEARCHES = ["Kanchipuram", "Silk", "Cotton", "Handloom", "Kurti", "Lehenga", "Banarasi", "Kids"];
