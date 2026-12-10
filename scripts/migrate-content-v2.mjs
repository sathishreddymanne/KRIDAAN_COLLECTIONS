/**
 * One-time migration to the "CMS" content structure (content v2).
 *
 *   categories.json   groups → category tree (Sarees › Silk Sarees …), + enabled
 *   collections.json  keeps only collection definitions
 *   banners.json      hero slides (from collections.json)
 *   promotions.json   offer tiles (from collections.json) as promotions
 *   homepage.json     ordered, switchable home page sections
 *   announcements.json, navigation.json, appearance.json – today's hard-coded texts
 *
 * Safe to run twice: it does nothing when categories.json is already v2.
 *   node scripts/migrate-content-v2.mjs
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";

const dir = path.resolve(import.meta.dirname, "../content");
const read = (f) => JSON.parse(readFileSync(path.join(dir, f), "utf8"));
const write = (f, v) => {
  writeFileSync(path.join(dir, f), JSON.stringify(v, null, 2) + "\n");
  console.log("wrote content/" + f);
};

const cats = read("categories.json");
if (cats.version >= 2) {
  console.log("content is already v2 – nothing to do");
  process.exit(0);
}
const cols = read("collections.json");
const today = new Date().toISOString().slice(0, 10);

// ---------- categories: tree ----------
const sareeTop = {
  slug: "sarees",
  name: "Sarees",
  parent: null,
  order: 1,
  enabled: true,
  tagline: "Silk, cotton, handloom & more",
  description:
    cols.collections.find((c) => c.slug === "sarees")?.description ??
    "Every saree in our collection – silk, cotton, handloom, designer and traditional weaves.",
  image: null,
};
let topOrder = 2;
const tree = [sareeTop];
for (const c of [...cats.categories].sort((a, b) => a.order - b.order)) {
  const { group, ...rest } = c;
  const isSaree = group === "sarees";
  tree.push({
    ...rest,
    parent: isSaree ? "sarees" : null,
    order: isSaree ? c.order : topOrder++,
    enabled: true,
  });
}
write("categories.json", { $schema: "./schema/categories.schema.json", version: 2, categories: tree });

// ---------- banners ----------
write("banners.json", {
  version: 1,
  slides: cols.heroSlides.map((s, i) => ({ id: `slide-${i + 1}`, enabled: true, ...s })),
});

// ---------- promotions (offer tiles) ----------
function targetOf(href) {
  const u = new URL(href, "http://x");
  const t = { categories: [], productIds: [], minDiscount: null, maxPrice: null };
  const m = /^\/(?:category|collections)\/([\w-]+)/.exec(u.pathname);
  if (m) t.categories.push(m[1] === "sarees" ? "sarees" : m[1]);
  if (u.searchParams.get("off")) t.minDiscount = Number(u.searchParams.get("off"));
  if (u.searchParams.get("max")) t.maxPrice = Number(u.searchParams.get("max"));
  return t;
}
write("promotions.json", {
  version: 1,
  promotions: (cols.offers ?? []).map((o, i) => ({
    id: `offer-${i + 1}`,
    enabled: true,
    title: o.title,
    subtitle: o.subtitle ?? "",
    discount: o.discount,
    image: null,
    target: targetOf(o.href),
    placements: ["tiles"],
    start: null,
    end: null,
    hideWhenExpired: true,
    createdAt: today,
  })),
});

// ---------- collections: definitions only ----------
write("collections.json", {
  $schema: "./schema/collections.schema.json",
  version: 2,
  affordablePriceLimit: cols.affordablePriceLimit,
  collections: cols.collections.map((c) =>
    c.rule.type === "group" ? { ...c, rule: { type: "category", category: c.rule.group } } : c,
  ),
});

// ---------- home page sections ----------
const section = (id, type, extra = {}) => ({ id, type, enabled: true, eyebrow: "", title: "", text: "", background: "plain", ...extra });
write("homepage.json", {
  version: 1,
  sections: [
    section("hero", "hero", { title: "Top banners" }),
    section("categories", "categories", { title: "Shop by category", style: "strip", tabs: ["sarees", "womens-fashion", "kids-fashion"] }),
    section("offers", "offers", { title: "Offer tiles" }),
    section("featured", "featured", {
      eyebrow: "Curated for you",
      title: "Featured Collections",
      background: "tinted",
      cards: cols.featured,
    }),
    section("trending", "products", {
      eyebrow: "Most loved this season",
      title: "Trending Sarees",
      source: { collection: "trending", category: "sarees", tag: null, productIds: [] },
      limit: 8,
      link: "/collections/trending",
    }),
    section("new-arrivals", "products", {
      eyebrow: "Fresh from the looms",
      title: "New Arrivals",
      source: { collection: "new-arrivals", category: null, tag: null, productIds: [] },
      limit: 8,
      link: "/collections/new-arrivals",
    }),
    section("best-sellers", "products", {
      eyebrow: "Customer favourites",
      title: "Best Sellers",
      background: "tinted",
      source: { collection: "best-sellers", category: null, tag: null, productIds: [] },
      limit: 8,
      link: "/collections/best-sellers",
    }),
    section("special-offers", "promotions", { eyebrow: "Limited time", title: "Special Offers" }),
    section("affordable", "affordable", { eyebrow: "Affordable Collections", title: "Beautiful styles under ₹1,999" }),
    section("saree-collection", "products", {
      enabled: false,
      eyebrow: "Silk · Cotton · Handloom",
      title: "Saree Collections",
      source: { collection: null, category: "sarees", tag: null, productIds: [] },
      limit: 8,
      link: "/category/sarees",
    }),
    section("handloom", "products", {
      enabled: false,
      eyebrow: "Woven by hand",
      title: "Handloom Collections",
      background: "tinted",
      source: { collection: null, category: "handloom-sarees", tag: null, productIds: [] },
      limit: 8,
      link: "/category/handloom-sarees",
    }),
    section("womens-fashion", "products", {
      eyebrow: "Kurtis · Anarkalis · Lehengas",
      title: "Women's Fashion",
      source: { collection: null, category: "womens-fashion", tag: null, productIds: [] },
      limit: 8,
      link: "/category/womens-fashion",
    }),
    section("kids-fashion", "products", {
      eyebrow: "Little ones, big celebrations",
      title: "Kids Fashion",
      background: "tinted",
      source: { collection: null, category: "kids-fashion", tag: null, productIds: [] },
      limit: 8,
      link: "/category/kids-fashion",
    }),
    section("about", "about", { title: "About us" }),
    section("testimonials", "testimonials", {
      enabled: false,
      eyebrow: "Happy customers",
      title: "What our customers say",
      items: [],
    }),
    section("contact", "contact", { title: "Order on WhatsApp" }),
  ],
});

// ---------- announcement bar ----------
if (!existsSync(path.join(dir, "announcements.json"))) {
  write("announcements.json", {
    version: 1,
    enabled: true,
    style: "maroon",
    rotateSeconds: 5,
    messages: [
      { id: "msg-1", enabled: true, text: "Retail & wholesale prices · Order easily on WhatsApp", href: "", start: null, end: null },
    ],
  });
}

// ---------- navigation ----------
write("navigation.json", {
  version: 1,
  header: [
    { label: "New Arrivals", href: "/collections/new-arrivals" },
    { label: "Trending", href: "/collections/trending" },
    { label: "Best Sellers", href: "/collections/best-sellers" },
    { label: "Under ₹1,999", href: "/collections/affordable" },
    { label: "About", href: "/about" },
  ],
  footer: {
    collections: [
      { label: "New Arrivals", href: "/collections/new-arrivals" },
      { label: "Trending Now", href: "/collections/trending" },
      { label: "Best Sellers", href: "/collections/best-sellers" },
      { label: "Under ₹1,999", href: "/collections/affordable" },
      { label: "All Products", href: "/shop" },
    ],
    help: [
      { label: "About Us", href: "/about" },
      { label: "Contact & WhatsApp", href: "/contact" },
      { label: "My Wishlist", href: "/wishlist" },
      { label: "Search", href: "/search" },
    ],
  },
});

// ---------- appearance ----------
write("appearance.json", {
  version: 1,
  theme: "maroon-gold",
  headerStyle: "velvet",
  footerNote: "",
});
