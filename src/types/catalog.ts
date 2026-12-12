export type Availability = "in_stock" | "limited" | "out_of_stock";

/** Category slugs come from content/categories.json (managed in the admin). */
export type CategorySlug = string;

export interface ProductDetails {
  fabric?: string;
  length?: string;
  occasion?: string;
  care?: string;
  [key: string]: string | undefined;
}

/** A product exactly as stored in content/products.json (normalised). */
export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  price: number;
  originalPrice: number | null;
  description: string;
  images: string[];
  availability: Availability;
  isNewArrival: boolean;
  isTrending: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  details: ProductDetails;
  tags: string[];
  /** manual display order (lower first); null = automatic */
  sortOrder: number | null;
  /** filter facets (explicit in products.json or derived – see src/lib/facets.ts) */
  fabric: string | null;
  colors: string[];
  occasions: string[];
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Lightweight shape sent to client components (cards, wishlist, filters). */
export interface ProductSummary {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  categoryName: string;
  /** this category and all its parents, e.g. ["silk-sarees", "sarees"] */
  categoryPath: string[];
  price: number;
  originalPrice: number | null;
  image: string;
  /** number of photos (for the WhatsApp enquiry links) */
  imageCount: number;
  availability: Availability;
  isNewArrival: boolean;
  isTrending: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  createdAt: string;
  fabric: string | null;
  colors: string[];
  occasions: string[];
  /** lower-cased text used for client-side search */
  searchText: string;
}

export interface Category {
  slug: CategorySlug;
  name: string;
  /** null = top level (e.g. "Sarees"); otherwise the parent slug (e.g. "silk-sarees" → "sarees") */
  parent: CategorySlug | null;
  order: number;
  enabled: boolean;
  tagline: string;
  description: string;
  image: string | null;
}

export type CollectionRule =
  | { type: "flag"; flag: "isNewArrival" | "isTrending" | "isBestSeller" | "isFeatured" }
  | { type: "maxPrice" }
  | { type: "category"; category: CategorySlug }
  | { type: "tag"; tag: string };

export interface Collection {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  rule: CollectionRule;
}

export interface HeroSlide {
  id?: string;
  enabled?: boolean;
  start?: string | null;
  end?: string | null;
  eyebrow: string;
  title: string;
  text: string;
  cta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  image: string;
  mobileImage: string;
  /** real photo slide: on phones only the buttons are overlaid */
  photo?: boolean;
}

export interface OfferTile {
  /** shown big as "50% OFF"; null = title shown big instead */
  discount: number | null;
  title: string;
  subtitle?: string;
  href: string;
}

export interface FeaturedCollection {
  title: string;
  subtitle: string;
  href: string;
  image: string;
}

// ---------------- website content (managed in the admin) ----------------

/** Common fields of every home page section (content/homepage.json). */
interface SectionBase {
  id: string;
  enabled: boolean;
  eyebrow: string;
  title: string;
  text: string;
  background: "plain" | "tinted";
}

export interface ProductSource {
  /** collection slug, e.g. "trending" */
  collection: string | null;
  /** category slug – includes its subcategories */
  category: string | null;
  /** product tag, e.g. "festive" */
  tag: string | null;
  /** hand-picked products (in this order); overrides the filters above when not empty */
  productIds: string[];
}

export interface Testimonial {
  name: string;
  place: string;
  text: string;
}

export type HomeSection =
  | (SectionBase & { type: "hero" })
  | (SectionBase & { type: "categories"; style: "strip" | "arches"; /** up to 3 big tabs after "All" */ tabs?: string[]; /** names shown on those tabs (blank = category name) */ tabLabels?: string[]; /** name of the first tab */ allLabel?: string })
  | (SectionBase & { type: "offers" })
  | (SectionBase & { type: "featured"; cards: FeaturedCollection[] })
  | (SectionBase & { type: "products"; source: ProductSource; limit: number; link: string })
  | (SectionBase & { type: "promotions" })
  | (SectionBase & { type: "affordable"; /** own photo (empty = the standard picture) */ image?: string })
  | (SectionBase & { type: "about" })
  | (SectionBase & { type: "testimonials"; items: Testimonial[] })
  | (SectionBase & { type: "contact" });

export type HomeSectionType = HomeSection["type"];

export interface AnnouncementMessage {
  id: string;
  enabled: boolean;
  text: string;
  href: string;
  start: string | null;
  end: string | null;
}

export type AnnouncementStyle = "maroon" | "gold" | "ivory" | "green" | "black";

export interface Announcements {
  enabled: boolean;
  style: AnnouncementStyle;
  rotateSeconds: number;
  messages: AnnouncementMessage[];
}

export type PromotionPlacement = "tiles" | "announcement" | "home-banner" | "category-top";

export interface Promotion {
  id: string;
  enabled: boolean;
  title: string;
  subtitle: string;
  /** shown as "30% OFF" – only products whose real price/MRP gives at least this discount are listed when minDiscount is set */
  discount: number | null;
  image: string | null;
  target: {
    categories: string[];
    productIds: string[];
    minDiscount: number | null;
    maxPrice: number | null;
  };
  placements: PromotionPlacement[];
  /** YYYY-MM-DD (inclusive); null = no limit */
  start: string | null;
  end: string | null;
  hideWhenExpired: boolean;
  /** optional custom link; default = the offer's own page /offers/<id> */
  link?: string;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface Navigation {
  header: NavLink[];
  footer: { collections: NavLink[]; help: NavLink[] };
}

export type ThemePreset = "maroon-gold" | "emerald-gold" | "navy-gold" | "plum-rose";

export interface Appearance {
  theme: ThemePreset;
  headerStyle: "velvet" | "plain";
  /** small word under the logo, e.g. "Collections" */
  logoSubtitle?: string;
  /** custom logo image (transparent PNG/WebP); null = built-in Kridaan logo */
  logo?: string | null;
  footerNote: string;
}
