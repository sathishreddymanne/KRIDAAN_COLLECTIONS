/**
 * Catalogue data access layer.
 *
 * All product / category / collection data comes from JSON files in /content.
 * UI components never import those files directly – they go through these
 * helpers. The Phase 2 admin portal will edit the same JSON files through
 * GitHub commits, so no UI changes are needed when data changes.
 */
import productsFile from "@content/products.json";
import categoriesFile from "@content/categories.json";
import collectionsFile from "@content/collections.json";
import type { Availability, Category, CategorySlug, Collection, Product, ProductSource, ProductSummary, Promotion } from "@/types/catalog";

import { COLORS, FABRICS, OCCASIONS, deriveFacets } from "@/lib/facets";

const AVAILABILITY: Availability[] = ["in_stock", "limited", "out_of_stock"];
const FALLBACK_IMAGE = "/images/placeholder-product.webp";

// ---------- categories (2-level tree: "Sarees" › "Silk Sarees") ----------
const rawCategories = (categoriesFile.categories as Category[]).map((c) => ({
  ...c,
  parent: c.parent ?? null,
  enabled: c.enabled !== false,
}));
const enabledSlugs = new Set(
  rawCategories.filter((c) => c.enabled && (!c.parent || rawCategories.find((p) => p.slug === c.parent)?.enabled !== false)).map((c) => c.slug),
);

/** Top-level categories (enabled), in order. */
export const topCategories: Category[] = rawCategories
  .filter((c) => !c.parent && enabledSlugs.has(c.slug))
  .sort((a, b) => a.order - b.order);

export function childrenOf(slug: string): Category[] {
  return rawCategories.filter((c) => c.parent === slug && enabledSlugs.has(c.slug)).sort((a, b) => a.order - b.order);
}

/** All enabled categories in tree order: Sarees, Silk Sarees, Cotton Sarees, …, Dress Materials, … */
export const categories: Category[] = topCategories.flatMap((t) => [t, ...childrenOf(t.slug)]);

/** Categories customers pick from (subcategories, plus top levels that have none). */
export const leafCategories: Category[] = topCategories.flatMap((t) => {
  const kids = childrenOf(t.slug);
  return kids.length ? kids : [t];
});

const categoryMap = new Map(categories.map((c) => [c.slug, c]));

export function getCategory(slug: string): Category | undefined {
  return categoryMap.get(slug);
}

/** ["silk-sarees", "sarees"] */
export function categoryPath(slug: string): string[] {
  const path: string[] = [];
  let c = categoryMap.get(slug);
  while (c && !path.includes(c.slug)) {
    path.push(c.slug);
    c = c.parent ? categoryMap.get(c.parent) : undefined;
  }
  return path;
}

// ---------- products (validated & normalised) ----------
function str(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v.trim() : fallback;
}

function normalise(raw: Record<string, unknown>, index: number): Product | null {
  const id = str(raw.id);
  const slug = str(raw.slug);
  const name = str(raw.name);
  const category = str(raw.category) as CategorySlug;
  const price = Number(raw.price);
  const problems: string[] = [];
  if (!id) problems.push("missing id");
  if (!slug) problems.push("missing slug");
  if (!name) problems.push("missing name");
  if (!categoryMap.has(category)) {
    // products of a category the owner switched off are simply not shown
    if (rawCategories.some((c) => c.slug === category)) return null;
    problems.push(`unknown category "${category}"`);
  }
  if (!Number.isFinite(price) || price < 0) problems.push("invalid price");
  if (problems.length) {
    console.warn(`[catalog] Skipping product #${index} (${id || "no id"}): ${problems.join(", ")}`);
    return null;
  }
  const original = raw.originalPrice == null ? null : Number(raw.originalPrice);
  const images = Array.isArray(raw.images) ? raw.images.filter((i): i is string => typeof i === "string" && i.length > 0) : [];
  const availability = AVAILABILITY.includes(raw.availability as Availability)
    ? (raw.availability as Availability)
    : "in_stock";
  const details = raw.details && typeof raw.details === "object" ? (raw.details as Product["details"]) : {};
  const facets = deriveFacets({ name, details, fabricType: raw.fabricType, colors: raw.colors, occasions: raw.occasions });
  return {
    id,
    slug,
    name,
    category,
    price,
    originalPrice: original != null && Number.isFinite(original) && original > price ? original : null,
    description: str(raw.description),
    images: images.length ? images : [FALLBACK_IMAGE],
    availability,
    isNewArrival: raw.isNewArrival === true,
    isTrending: raw.isTrending === true,
    isBestSeller: raw.isBestSeller === true,
    isFeatured: raw.isFeatured === true,
    details,
    tags: Array.isArray(raw.tags) ? raw.tags.filter((t): t is string => typeof t === "string") : [],
    ...facets,
    sortOrder: typeof raw.sortOrder === "number" && Number.isFinite(raw.sortOrder) ? raw.sortOrder : null,
    isDemo: raw.isDemo === true,
    createdAt: str(raw.createdAt),
    updatedAt: str(raw.updatedAt),
  };
}

function loadProducts(): Product[] {
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();
  const list: Product[] = [];
  (productsFile.products as unknown as Record<string, unknown>[]).forEach((raw, i) => {
    const p = normalise(raw, i);
    if (!p) return;
    if (seenIds.has(p.id) || seenSlugs.has(p.slug)) {
      console.warn(`[catalog] Skipping duplicate product ${p.id} / ${p.slug}`);
      return;
    }
    seenIds.add(p.id);
    seenSlugs.add(p.slug);
    list.push(p);
  });
  return list;
}

const products: Product[] = loadProducts();
const bySlug = new Map(products.map((p) => [p.slug, p]));
const byId = new Map(products.map((p) => [p.id, p]));

export function getAllProducts(): Product[] {
  return products;
}

export function getProductBySlug(slug: string): Product | undefined {
  return bySlug.get(slug);
}

export function getProductById(id: string): Product | undefined {
  return byId.get(id);
}

/** Products in this category or any of its subcategories. */
export function getProductsByCategory(slug: CategorySlug): Product[] {
  return products.filter((p) => categoryPath(p.category).includes(slug));
}

export function isSaree(p: Pick<Product, "category">): boolean {
  return categoryPath(p.category).includes("sarees");
}

/** Default merchandising order: featured, trending, best sellers, newest. */
export function sortFeatured<
  T extends Pick<Product, "isFeatured" | "isTrending" | "isBestSeller" | "createdAt" | "availability"> & { sortOrder?: number | null },
>(list: T[]): T[] {
  const score = (p: T) =>
    (p.availability === "out_of_stock" ? -100 : 0) +
    (p.isFeatured ? 4 : 0) +
    (p.isTrending ? 2 : 0) +
    (p.isBestSeller ? 1 : 0);
  // manual display order (set in the admin) wins; the rest follow the automatic order
  const manual = (p: T) => (typeof p.sortOrder === "number" ? p.sortOrder : Number.POSITIVE_INFINITY);
  return list
    .slice()
    .sort((a, b) => manual(a) - manual(b) || score(b) - score(a) || b.createdAt.localeCompare(a.createdAt));
}

export function sortNewest<T extends Pick<Product, "createdAt">>(list: T[]): T[] {
  return list.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getRelatedProducts(product: Product, limit = 8): Product[] {
  const same = products.filter((p) => p.id !== product.id && p.category === product.category);
  const top = categoryPath(product.category).at(-1);
  const similar = products.filter(
    (p) => p.id !== product.id && p.category !== product.category && categoryPath(p.category).at(-1) === top,
  );
  return [...sortFeatured(same), ...sortFeatured(similar)].filter((p) => p.availability !== "out_of_stock").slice(0, limit);
}

// ---------- collections ----------
export const AFFORDABLE_PRICE_LIMIT: number = collectionsFile.affordablePriceLimit;
export const collections = collectionsFile.collections as Collection[];

export function getCollection(slug: string): Collection | undefined {
  return collections.find((c) => c.slug === slug);
}

export function getCollectionProducts(collection: Collection): Product[] {
  const rule = collection.rule;
  let list: Product[];
  switch (rule.type) {
    case "flag":
      list = products.filter((p) => p[rule.flag]);
      break;
    case "maxPrice":
      list = products.filter((p) => p.price <= AFFORDABLE_PRICE_LIMIT);
      break;
    case "category":
      list = getProductsByCategory(rule.category);
      break;
    case "tag":
      list = products.filter((p) => p.tags.includes(rule.tag));
      break;
    default:
      list = [];
  }
  return rule.type === "flag" && rule.flag === "isNewArrival" ? sortNewest(list) : sortFeatured(list);
}

export function getCategoryImage(category: Category): string {
  if (category.image) return category.image;
  const first = sortFeatured(getProductsByCategory(category.slug))[0];
  return first?.images[0] ?? FALLBACK_IMAGE;
}

// ---------- client payloads ----------
export function toSummary(p: Product): ProductSummary {
  const categoryName = getCategory(p.category)?.name ?? "";
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category,
    categoryName,
    categoryPath: categoryPath(p.category),
    price: p.price,
    originalPrice: p.originalPrice,
    image: p.images[0],
    imageCount: p.images.length,
    availability: p.availability,
    isNewArrival: p.isNewArrival,
    isTrending: p.isTrending,
    isBestSeller: p.isBestSeller,
    isFeatured: p.isFeatured,
    createdAt: p.createdAt,
    fabric: p.fabric,
    colors: p.colors,
    occasions: p.occasions,
    searchText: [
      p.name,
      categoryName,
      // parent categories too, so "kids" finds everything under Kids
      ...categoryPath(p.category).map((slug) => categoryMap.get(slug)?.name),
      p.id,
      p.details.fabric,
      p.details.occasion,
      ...p.tags,
      FABRICS.find((f) => f.slug === p.fabric)?.label,
      ...p.colors.map((c) => COLORS.find((x) => x.slug === c)?.label),
      ...p.occasions.map((o) => OCCASIONS.find((x) => x.slug === o)?.label),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase(),
  };
}

export function summaries(list: Product[]): ProductSummary[] {
  return list.map(toSummary);
}

/** Products for a home page section: hand-picked, or filtered by collection / category / tag. */
export function productsFromSource(source: ProductSource, limit: number): Product[] {
  const ids = (source.productIds ?? []).filter(Boolean);
  if (ids.length) {
    return ids.map((id) => byId.get(id)).filter((p): p is Product => !!p && p.availability !== "out_of_stock").slice(0, limit);
  }
  let list = products;
  let newestFirst = false;
  if (source.collection) {
    const col = getCollection(source.collection);
    list = col ? getCollectionProducts(col) : [];
    newestFirst = col?.rule.type === "flag" && col.rule.flag === "isNewArrival";
  }
  if (source.category) {
    const cat = source.category;
    list = list.filter((p) => categoryPath(p.category).includes(cat));
  }
  if (source.tag) {
    const tag = source.tag;
    list = list.filter((p) => p.tags.includes(tag));
  }
  list = list.filter((p) => p.availability !== "out_of_stock");
  return (newestFirst ? sortNewest(list) : sortFeatured(list)).slice(0, Math.max(1, Math.min(24, limit || 8)));
}

/** Real discount from price and MRP (0 when there is no MRP). */
export function discountPercent(p: Pick<Product, "price" | "originalPrice">): number {
  return p.originalPrice && p.originalPrice > p.price ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
}

/**
 * Products of an offer: in its categories / hand-picked list, and – when a minimum
 * discount is set – only products whose REAL price and MRP give at least that discount.
 * Nothing is recalculated: customers always see the actual price and MRP.
 */
export function getPromotionProducts(promo: Promotion): Product[] {
  const t = promo.target;
  let list = products.filter((p) => p.availability !== "out_of_stock");
  if (t.productIds.length || t.categories.length) {
    list = list.filter((p) => t.productIds.includes(p.id) || t.categories.some((c) => categoryPath(p.category).includes(c)));
  }
  if (t.minDiscount) list = list.filter((p) => discountPercent(p) >= t.minDiscount!);
  if (t.maxPrice) list = list.filter((p) => p.price <= t.maxPrice!);
  return sortFeatured(list);
}
