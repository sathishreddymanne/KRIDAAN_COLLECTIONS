import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { SearchIntro } from "@/components/catalog/SearchIntro";
import { categories, getAllProducts, sortFeatured, summaries } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Search",
  description: "Search KRIDAAN Collections by product name, fabric, colour, occasion or product ID.",
  robots: { index: false, follow: true },
};

export default function SearchPage() {
  const products = summaries(sortFeatured(getAllProducts()));
  return (
    <div className="container-page pb-6 pt-3 md:py-8">
      <SearchIntro />
      <CatalogBrowser
        products={products}
        basePath="/search"
        autoFocusSearch
        compactSearch
        categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
      />
    </div>
  );
}
