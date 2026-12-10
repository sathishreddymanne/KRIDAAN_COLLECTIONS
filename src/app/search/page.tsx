import type { Metadata } from "next";
import Link from "next/link";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { categories, getAllProducts, sortFeatured, summaries } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Search",
  description: "Search KRIDAAN Collections by product name, fabric, colour, occasion or product ID.",
  robots: { index: false, follow: true },
};

const popular = ["Kanchipuram", "Silk", "Cotton", "Handloom", "Kurti", "Lehenga", "Banarasi", "Kids"];

export default function SearchPage() {
  const products = summaries(sortFeatured(getAllProducts()));
  return (
    <div className="container-page py-6 md:py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Search" }]} />
      <h1 className="mb-5 mt-3 text-[2.2rem] font-semibold leading-tight text-maroon-800 md:text-5xl">Search the collection</h1>
      <div className="mb-6 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">Popular:</span>
        {popular.map((p) => (
          <Link key={p} href={`/search?q=${encodeURIComponent(p)}`} className="rounded-full bg-cream-100 px-3 py-1.5 text-maroon-800 transition hover:bg-cream-200">
            {p}
          </Link>
        ))}
      </div>
      <CatalogBrowser
        products={products}
        basePath="/search"
        autoFocusSearch
        categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
      />
    </div>
  );
}
