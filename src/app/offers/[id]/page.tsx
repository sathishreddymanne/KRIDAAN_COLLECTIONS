import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { PageHeader } from "@/components/ui/PageHeader";
import { ScheduleGate } from "@/components/ui/ScheduleGate";
import { categories, getPromotionProducts, summaries } from "@/lib/catalog";
import { getPromotion, promotions } from "@/lib/content";
import { OfferEnded } from "./OfferEnded";

export function generateStaticParams() {
  return promotions.length ? promotions.map((p) => ({ id: p.id })) : [{ id: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/offers/[id]">): Promise<Metadata> {
  const { id } = await params;
  const promo = getPromotion(id);
  if (!promo) return { title: "Offer not found" };
  const title = promo.discount ? `${promo.discount}% OFF – ${promo.title}` : promo.title;
  return { title, description: promo.subtitle || title, alternates: { canonical: `/offers/${promo.id}` } };
}

export default async function OfferPage({ params }: PageProps<"/offers/[id]">) {
  const { id } = await params;
  const promo = getPromotion(id);
  if (!promo) notFound();
  const products = summaries(getPromotionProducts(promo));
  const used = new Set(products.flatMap((p) => p.categoryPath));
  const filterCategories = categories.filter((c) => used.has(c.slug) && c.parent).map((c) => ({ slug: c.slug, name: c.name }));
  const ended = (
    <div className="container-page py-16 text-center">
      <p className="font-serif text-3xl font-semibold text-maroon-800">This offer has ended</p>
      <p className="mt-2 text-sm text-muted">Explore our latest collections instead.</p>
    </div>
  );

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Offers" }, { label: promo.title }]}
        eyebrow={promo.discount ? `${promo.discount}% OFF` : "Special offer"}
        title={promo.title}
        description={promo.subtitle || undefined}
        compact
      />
      {/* when the dates are over, the products are replaced by a short note */}
      <ScheduleGate start={promo.start} end={promo.end} hideWhenExpired={promo.hideWhenExpired}>
        <div className="container-page pb-6 pt-3 md:py-8">
          <CatalogBrowser
            products={products}
            basePath={`/offers/${promo.id}`}
            showSearch={false}
            categories={filterCategories.length > 1 ? filterCategories : undefined}
            emptyTitle="No products in this offer right now"
          />
        </div>
      </ScheduleGate>
      {(promo.start || promo.end) && <OfferEnded start={promo.start} end={promo.end} hide={promo.hideWhenExpired}>{ended}</OfferEnded>}
    </>
  );
}
