import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProductGrid } from "@/components/product/ProductGrid";
import { SectionNav } from "@/components/catalog/SectionNav";
import { childrenOf, getAllProducts, getCategoryImage, sortFeatured, summaries, topCategories } from "@/lib/catalog";
import type { Category } from "@/types/catalog";

export const metadata: Metadata = {
  title: "All Categories",
  description: "Every KRIDAAN Collections category – silk, cotton, handloom, designer and traditional sarees, dress materials, women's and kids fashion.",
  alternates: { canonical: "/categories" },
};

/** One section per category that customers pick from; products appear once each. */
function buildSections() {
  const all = sortFeatured(getAllProducts());
  const exact = (slug: string) => summaries(all.filter((p) => p.category === slug));
  const list: { category: Category; name: string; products: ReturnType<typeof exact> }[] = [];
  for (const top of topCategories) {
    const kids = childrenOf(top.slug);
    if (kids.length) {
      for (const k of kids) list.push({ category: k, name: k.name, products: exact(k.slug) });
      // products placed directly in "Sarees" (not a sub-type) still get a home
      const direct = exact(top.slug);
      if (direct.length) list.push({ category: top, name: `Other ${top.name}`, products: direct });
    } else {
      list.push({ category: top, name: top.name, products: exact(top.slug) });
    }
  }
  return list.filter((s) => s.products.length);
}

export default function CategoriesPage() {
  const sections = buildSections();
  return (
    <>
      <PageHeader crumbs={[{ label: "Home", href: "/" }, { label: "Categories" }]} title="All Categories" compact />

      {/* 1. every category at a glance – tap to jump to its products below */}
      <div className="container-page py-4 md:py-6">
        <ul className="grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-4 md:grid-cols-6">
          {sections.map(({ category, name, products }) => (
            <li key={category.slug}>
              <a href={`#sec-${category.slug}`} className="group flex flex-col items-center text-center">
                <span className="relative block aspect-square w-full max-w-[6.5rem] overflow-hidden rounded-2xl border-2 border-gold-300/80 bg-cream-100 shadow-soft transition group-hover:border-gold-500">
                  <Image src={getCategoryImage(category)} alt="" fill sizes="(min-width: 768px) 120px, 30vw" className="object-cover transition duration-500 group-hover:scale-105" />
                </span>
                <span className="mt-1.5 line-clamp-2 text-[0.8rem] font-medium leading-tight text-ink">{name}</span>
                <span className="text-[0.7rem] text-muted">{products.length} items</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* 2. sticky section names – the one on screen is highlighted */}
      <SectionNav sections={sections.map((s) => ({ slug: s.category.slug, name: s.name }))} />

      {/* 3. all products, section by section */}
      <div className="container-page pb-10">
        {sections.map(({ category, name, products }) => (
          <section key={category.slug} id={`sec-${category.slug}`} aria-labelledby={`h-${category.slug}`} className="scroll-mt-32 pt-7 md:scroll-mt-36">
            <div className="mb-4 flex items-end justify-between gap-3 border-b border-cream-200 pb-2">
              <h2 id={`h-${category.slug}`} className="text-2xl font-semibold leading-tight text-maroon-800 md:text-3xl">
                {name} <span className="align-middle text-sm font-normal text-muted">({products.length})</span>
              </h2>
              <Link href={`/category/${category.slug}`} className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-maroon-700">
                View all <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <ProductGrid products={products} />
          </section>
        ))}
      </div>
    </>
  );
}
