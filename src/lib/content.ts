/**
 * Website content managed in the admin (Website Content Manager, Banners, Offers,
 * Announcements, Navigation, Appearance). Every file is optional: when it is
 * missing or broken the site falls back to the defaults below, so it never breaks.
 */
import homepageFile from "@content/homepage.json";
import bannersFile from "@content/banners.json";
import announcementsFile from "@content/announcements.json";
import promotionsFile from "@content/promotions.json";
import navigationFile from "@content/navigation.json";
import appearanceFile from "@content/appearance.json";
import type {
  Announcements,
  Appearance,
  HeroSlide,
  HomeSection,
  Navigation,
  Promotion,
  PromotionPlacement,
  ThemePreset,
} from "@/types/catalog";

const SECTION_TYPES = new Set(["hero", "categories", "offers", "featured", "products", "promotions", "affordable", "about", "testimonials", "contact"]);

function arr<T>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}

// ---------- home page ----------
export const homeSections: HomeSection[] = arr<HomeSection>((homepageFile as { sections?: unknown }).sections).filter(
  (s) => s && typeof s.id === "string" && SECTION_TYPES.has(s.type),
);

// ---------- hero banners ----------
export const bannerSlides: HeroSlide[] = arr<HeroSlide>((bannersFile as { slides?: unknown }).slides).filter(
  (s) => s && s.enabled !== false && typeof s.image === "string" && typeof s.title === "string",
);

// ---------- announcement bar ----------
const STYLES = ["maroon", "gold", "ivory", "green", "black"];
const a = announcementsFile as Partial<Announcements>;
export const announcements: Announcements = {
  enabled: a.enabled !== false,
  style: STYLES.includes(a.style as string) ? (a.style as Announcements["style"]) : "maroon",
  rotateSeconds: Math.min(15, Math.max(3, Number(a.rotateSeconds) || 5)),
  messages: arr<Announcements["messages"][number]>(a.messages).filter((m) => m && m.enabled !== false && typeof m.text === "string" && m.text.trim()),
};

// ---------- promotions ----------
export const promotions: Promotion[] = arr<Promotion>((promotionsFile as { promotions?: unknown }).promotions)
  .filter((p) => p && typeof p.id === "string" && p.enabled !== false && typeof p.title === "string")
  .map((p) => ({
    ...p,
    subtitle: p.subtitle ?? "",
    discount: typeof p.discount === "number" && p.discount > 0 ? p.discount : null,
    image: p.image ?? null,
    target: {
      categories: arr<string>(p.target?.categories),
      productIds: arr<string>(p.target?.productIds),
      minDiscount: p.target?.minDiscount ?? null,
      maxPrice: p.target?.maxPrice ?? null,
    },
    placements: arr<PromotionPlacement>(p.placements),
    start: p.start ?? null,
    end: p.end ?? null,
    hideWhenExpired: p.hideWhenExpired !== false,
  }));

export function promotionsFor(placement: PromotionPlacement): Promotion[] {
  return promotions.filter((p) => p.placements.includes(placement));
}

export function getPromotion(id: string): Promotion | undefined {
  return promotions.find((p) => p.id === id);
}

export function promotionHref(p: Promotion): string {
  return p.link?.trim() || `/offers/${p.id}`;
}

// ---------- navigation ----------
const n = navigationFile as Partial<Navigation>;
const safeLinks = (v: unknown) =>
  arr<{ label: string; href: string }>(v).filter((l) => l && typeof l.label === "string" && /^(\/|https:\/\/)/.test(l.href ?? ""));
export const navigation: Navigation = {
  header: safeLinks(n.header),
  footer: { collections: safeLinks(n.footer?.collections), help: safeLinks(n.footer?.help) },
};

// ---------- appearance ----------
const THEMES: ThemePreset[] = ["maroon-gold", "emerald-gold", "navy-gold", "plum-rose"];
const ap = appearanceFile as Partial<Appearance>;
export const appearance: Required<Appearance> = {
  theme: THEMES.includes(ap.theme as ThemePreset) ? (ap.theme as ThemePreset) : "maroon-gold",
  headerStyle: ap.headerStyle === "plain" ? "plain" : "velvet",
  logoSubtitle: typeof ap.logoSubtitle === "string" ? ap.logoSubtitle : "Collections",
  logo: typeof ap.logo === "string" && ap.logo.startsWith("/images/") ? ap.logo : null,
  footerNote: typeof ap.footerNote === "string" ? ap.footerNote : "",
};
