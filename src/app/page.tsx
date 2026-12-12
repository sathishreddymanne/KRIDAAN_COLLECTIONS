import { Hero } from "@/components/home/Hero";
import { CategoryStrip } from "@/components/home/CategoryStrip";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { FeaturedCollections } from "@/components/home/FeaturedCollections";
import { AffordableBanner } from "@/components/home/AffordableBanner";
import { AboutSection } from "@/components/home/AboutSection";
import { WhatsAppSection } from "@/components/home/WhatsAppSection";
import { OfferTiles } from "@/components/home/OfferTiles";
import { PromoBanners } from "@/components/home/PromoBanners";
import { Testimonials } from "@/components/home/Testimonials";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductRail } from "@/components/product/ProductRail";
import { AFFORDABLE_PRICE_LIMIT, getAllProducts, productsFromSource, sortFeatured, summaries } from "@/lib/catalog";
import { homeSections, promotionsFor } from "@/lib/content";
import { cn } from "@/lib/format";
import type { HomeSection } from "@/types/catalog";

/**
 * The home page is a list of sections from content/homepage.json – the owner
 * switches them on/off, reorders and renames them in the admin (Website Content Manager).
 */
export default function HomePage() {
  return (
    <>
      {homeSections
        .filter((s) => s.enabled)
        .map((s) => (
          <Section key={s.id} section={s} />
        ))}
    </>
  );
}

function Wrap({ s, children, label }: { s: HomeSection; children: React.ReactNode; label?: string }) {
  const tinted = s.background === "tinted";
  return (
    <section
      id={`section-${s.id}`}
      aria-labelledby={s.title && !label ? `${s.id}-heading` : undefined}
      aria-label={label}
      className={cn("py-10 md:py-16", tinted && "bg-cream-100/70")}
    >
      <div className="container-page">{children}</div>
    </section>
  );
}

function Section({ section: s }: { section: HomeSection }) {
  switch (s.type) {
    case "hero":
      return <Hero />;
    case "categories":
      return s.style === "arches" ? (
        <Wrap s={s}>
          <SectionHeading id={`${s.id}-heading`} eyebrow={s.eyebrow || "Shop by category"} title={s.title || "Our Collections"} />
          <CategoryShowcase />
        </Wrap>
      ) : (
        <CategoryStrip tabs={s.tabs} tabLabels={s.tabLabels} allLabel={s.allLabel} />
      );
    case "offers":
      return <OfferTiles />;
    case "featured":
      if (!s.cards?.length) return null;
      return (
        <Wrap s={s}>
          <SectionHeading id={`${s.id}-heading`} eyebrow={s.eyebrow} title={s.title || "Featured Collections"} />
          <FeaturedCollections cards={s.cards} />
        </Wrap>
      );
    case "products": {
      const list = summaries(productsFromSource(s.source, s.limit));
      if (!list.length) return null;
      return (
        <Wrap s={s}>
          <SectionHeading id={`${s.id}-heading`} eyebrow={s.eyebrow} title={s.title} href={s.link || undefined} />
          <ProductRail products={list} label={s.title} />
        </Wrap>
      );
    }
    case "promotions": {
      const items = promotionsFor("home-banner");
      if (!items.length) return null;
      return (
        <Wrap s={s}>
          {s.title && <SectionHeading id={`${s.id}-heading`} eyebrow={s.eyebrow} title={s.title} />}
          <PromoBanners items={items} />
        </Wrap>
      );
    }
    case "affordable": {
      const list = summaries(
        sortFeatured(getAllProducts().filter((p) => p.availability !== "out_of_stock" && p.price <= AFFORDABLE_PRICE_LIMIT)).slice(0, 8),
      );
      return (
        <Wrap s={s} label="Affordable collections">
          <AffordableBanner eyebrow={s.eyebrow} title={s.title} text={s.text} image={s.image} />
          {list.length > 0 && (
            <div className="mt-8 md:mt-12">
              <ProductRail products={list} label="Affordable picks" />
            </div>
          )}
        </Wrap>
      );
    }
    case "about":
      return (
        <Wrap s={s} label="About us">
          <div className="py-2 md:py-4">
            <AboutSection eyebrow={s.eyebrow} title={s.title === "About us" ? "" : s.title} text={s.text} />
          </div>
        </Wrap>
      );
    case "testimonials": {
      const items = (s.items ?? []).filter((t) => t.text?.trim() && t.name?.trim());
      if (!items.length) return null;
      return (
        <Wrap s={s}>
          <SectionHeading id={`${s.id}-heading`} eyebrow={s.eyebrow} title={s.title || "What our customers say"} />
          <Testimonials items={items} />
        </Wrap>
      );
    }
    case "contact":
      return (
        <Wrap s={s} label="Order on WhatsApp">
          <WhatsAppSection eyebrow={s.eyebrow} title={s.title === "Order on WhatsApp" ? "" : s.title} text={s.text} />
        </Wrap>
      );
    default:
      return null;
  }
}
