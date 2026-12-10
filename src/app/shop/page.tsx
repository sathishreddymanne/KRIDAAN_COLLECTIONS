import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { PageHeader } from "@/components/ui/PageHeader";
import { categories, getAllProducts, sortFeatured, summaries } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop All – Sarees, Dress Materials & Ethnic Wear",
  description: "Browse every KRIDAAN Collections product – silk, cotton, handloom, designer and traditional sarees, dress materials, women's and kids fashion.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage() {
  const products = summaries(sortFeatured(getAllProducts()));
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Shop" }]}
        eyebrow="The full collection"
        title="Shop All"
        description="Sarees, handlooms, dress materials and ethnic wear for women and kids – filter by category, price and availability."
      />
      <div className="container-page py-6 md:py-10">
        <CatalogBrowser
          products={products}
          basePath="/shop"
          categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
        />
      </div>
    </>
  );
}
