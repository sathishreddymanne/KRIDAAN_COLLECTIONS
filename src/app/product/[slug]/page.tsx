import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, MessageCircleHeart, PackageCheck, Tag } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductGallery } from "@/components/product/ProductGallery";
import { PriceTag } from "@/components/product/PriceTag";
import { ProductActions, ProductStickyBar, WhatsAppEnquiryButton } from "@/components/product/ProductActions";
import { ProductRail } from "@/components/product/ProductRail";
import { getAllProducts, getCategory, getProductBySlug, getRelatedProducts, summaries } from "@/lib/catalog";
import { availabilityLabel, cn, discountPercent, formatPrice } from "@/lib/format";
import { SITE_URL } from "@/config/site";

export function generateStaticParams() {
  const products = getAllProducts();
  return products.length ? products.map((p) => ({ slug: p.slug })) : [{ slug: "__empty_catalog__" }];
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Product not found", robots: { index: false } };
  const description = `${product.description.slice(0, 150)}${product.description.length > 150 ? "…" : ""} ${formatPrice(product.price)}.`;
  return {
    title: product.name,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      type: "website",
      title: `${product.name} – ${formatPrice(product.price)}`,
      description,
      // JPG copy of the main photo (made at build time) – WhatsApp shows it in the chat when the link is sent
      images: [{ url: `/share/${product.slug}-1.jpg`, alt: product.name }],
    },
  };
}

const detailLabels: Record<string, string> = {
  fabric: "Fabric",
  length: "Size / Length",
  occasion: "Occasion",
  care: "Care",
};

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const category = getCategory(product.category);
  const related = summaries(getRelatedProducts(product));
  const off = discountPercent(product.price, product.originalPrice);
  const soldOut = product.availability === "out_of_stock";
  const ref = { id: product.id, slug: product.slug, name: product.name, price: product.price, availability: product.availability, imageCount: product.images.length };
  const details = Object.entries(product.details).filter(([, v]) => v);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.id,
    description: product.description,
    image: product.images.map((i) => `${SITE_URL}${i}`),
    category: category?.name,
    brand: { "@type": "Brand", name: "KRIDAAN Collections" },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.price,
      url: `${SITE_URL}/product/${product.slug}`,
      availability:
        product.availability === "out_of_stock" ? "https://schema.org/OutOfStock" : product.availability === "limited" ? "https://schema.org/LimitedAvailability" : "https://schema.org/InStock",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <div className="container-page hidden pt-6 sm:block">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            ...(category ? [{ label: category.name, href: `/category/${category.slug}` }] : []),
            { label: product.name },
          ]}
        />
      </div>

      <div className="sm:container-page grid gap-6 pb-10 sm:pt-5 md:gap-10 lg:grid-cols-[1.08fr_1fr] lg:gap-14 lg:pb-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ProductGallery images={product.images} name={product.name} soldOut={soldOut} productId={product.id} />
        </div>

        <div className="px-4 sm:px-0">
          {category && (
            <Link href={`/category/${category.slug}`} className="text-[0.7rem] font-medium uppercase tracking-[0.26em] text-gold-600 hover:underline">
              {category.name}
            </Link>
          )}
          <h1 className="mt-2 text-[1.95rem] font-semibold leading-[1.12] text-maroon-800 md:text-[2.6rem]">{product.name}</h1>

          <div className="mt-3 flex flex-wrap gap-2">
            {product.isNewArrival && <span className="rounded-full bg-maroon-800 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-wider text-ivory">New arrival</span>}
            {product.isTrending && <span className="rounded-full bg-gold-400 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-wider text-maroon-950">Trending</span>}
            {product.isBestSeller && <span className="rounded-full border border-maroon-700/30 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-wider text-maroon-800">Best seller</span>}
          </div>

          <div className="mt-5 border-y border-cream-200 py-5">
            <PriceTag price={product.price} originalPrice={product.originalPrice} size="lg" />
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2.5">
              <p
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium",
                  soldOut ? "bg-cream-200 text-muted" : product.availability === "limited" ? "bg-gold-200 text-maroon-800" : "bg-success/10 text-success",
                )}
              >
                <span className={cn("size-2 rounded-full", soldOut ? "bg-muted" : product.availability === "limited" ? "bg-gold-600" : "bg-success")} aria-hidden="true" />
                {availabilityLabel[product.availability]}
              </p>
              {/* WhatsApp sits right beside the stock label so it is visible without scrolling */}
              <div id="product-whatsapp" className="flex-1">
                <WhatsAppEnquiryButton product={ref} size="sm" className="w-full" />
              </div>
            </div>
            {off > 0 && product.originalPrice && (
              <p className="mt-3 text-sm text-success">You save {formatPrice(product.originalPrice - product.price)}</p>
            )}
            <p className="mt-1 text-xs text-muted">Displayed price · Wholesale pricing available for bulk orders</p>
          </div>

          <div className="mt-5">
            <ProductActions product={ref} />
            {soldOut && (
              <p className="mt-3 text-sm text-muted">This piece is currently unavailable. Message us – we can check for a restock or suggest similar designs.</p>
            )}
          </div>

          <ul className="mt-6 grid grid-cols-3 gap-2 text-center text-[0.72rem] leading-snug text-muted">
            <li className="rounded-2xl bg-cream-100 px-2 py-3">
              <BadgeCheck className="mx-auto mb-1 size-5 text-maroon-700" strokeWidth={1.6} aria-hidden="true" />
              Quality checked
            </li>
            <li className="rounded-2xl bg-cream-100 px-2 py-3">
              <Tag className="mx-auto mb-1 size-5 text-maroon-700" strokeWidth={1.6} aria-hidden="true" />
              Wholesale rates
            </li>
            <li className="rounded-2xl bg-cream-100 px-2 py-3">
              <MessageCircleHeart className="mx-auto mb-1 size-5 text-maroon-700" strokeWidth={1.6} aria-hidden="true" />
              Order via WhatsApp
            </li>
          </ul>

          <section aria-labelledby="desc-heading" className="mt-8">
            <h2 id="desc-heading" className="text-2xl font-semibold text-maroon-800">
              Description
            </h2>
            <p className="mt-2 leading-relaxed text-ink/85">{product.description || "Details for this product will be updated soon."}</p>
          </section>

          {details.length > 0 && (
            <section aria-labelledby="details-heading" className="mt-7">
              <h2 id="details-heading" className="text-2xl font-semibold text-maroon-800">
                Product details
              </h2>
              <dl className="mt-3 divide-y divide-cream-200 rounded-2xl border border-cream-200 bg-cream-50 text-sm">
                {details.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3 px-4 py-3">
                    <dt className="text-muted">{detailLabels[k] ?? k}</dt>
                    <dd className="text-ink">{v}</dd>
                  </div>
                ))}
                <div className="grid grid-cols-[7.5rem_1fr] gap-3 px-4 py-3">
                  <dt className="text-muted">Product ID</dt>
                  <dd className="font-mono text-xs leading-5 text-ink">{product.id}</dd>
                </div>
              </dl>
            </section>
          )}

          <p className="mt-6 flex items-start gap-2 rounded-2xl border border-gold-300/60 bg-gold-200/30 p-4 text-sm leading-relaxed text-ink/80">
            <PackageCheck className="mt-0.5 size-5 shrink-0 text-gold-600" aria-hidden="true" />
            Colours may vary slightly due to lighting and screen settings. Message us on WhatsApp for more photos or a
            video of this piece.
          </p>
          {product.isDemo && (
            <p className="mt-3 text-xs italic text-muted/80">Sample product shown for preview purposes.</p>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="border-t border-cream-200 bg-cream-100/60 py-12 md:py-16">
          <div className="container-page">
            <SectionHeading
              id="related-heading"
              eyebrow="You may also like"
              title="Related Products"
              href={category ? `/category/${category.slug}` : "/shop"}
              linkLabel={category ? `More ${category.name}` : "Shop all"}
            />
            <ProductRail products={related} label="Related products" />
          </div>
        </section>
      )}

      {/* extra space so the sticky mobile bar never covers content */}
      <div className="h-16 md:hidden" aria-hidden="true" />
      <ProductStickyBar product={ref} priceLabel={formatPrice(product.price)} revealAfterId="product-whatsapp" />
    </>
  );
}
