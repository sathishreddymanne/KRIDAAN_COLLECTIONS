import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { PageHeader } from "@/components/ui/PageHeader";
import { categories, childrenOf, getCategory, getCategoryImage, getProductsByCategory, sortFeatured, summaries } from "@/lib/catalog";
import { promotions } from "@/lib/content";
import { PromoBanners } from "@/components/home/PromoBanners";
import { cn } from "@/lib/format";

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return { title: "Category not found" };
  return {
    title: category.name,
    description: category.description,
    alternates: { canonical: `/category/${category.slug}` },
    openGraph: { title: `${category.name} | KRIDAAN Collections`, description: category.description, images: [getCategoryImage(category)] },
  };
}

export default async function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();
  const products = summaries(sortFeatured(getProductsByCategory(category.slug)));
  const parent = category.parent ? getCategory(category.parent) : undefined;
  // chips: for "Sarees" → its subcategories; for "Silk Sarees" → "All Sarees" + its siblings
  const chipRoot = parent ?? category;
  const kids = childrenOf(chipRoot.slug);
  const siblings = kids.length ? [{ ...chipRoot, name: `All ${chipRoot.name}` }, ...kids] : [];
  // offers placed "on top of category pages" that target this category (or a parent of it)
  const promos = promotions.filter(
    (p) => p.placements.includes("category-top") && (p.target.categories.length === 0 || p.target.categories.some((c) => c === category.slug || c === parent?.slug)),
  );

  return (
    <>
      <PageHeader
        crumbs={[
          { label: "Home", href: "/" },
          parent ? { label: parent.name, href: `/category/${parent.slug}` } : { label: "Shop", href: "/shop" },
          { label: category.name },
        ]}
        title={category.name}
        description={category.description}
        compact
      >
        {siblings.length > 0 && (
        <nav aria-label="Related categories" className="-mx-4 mt-2.5 sm:-mx-6 md:mx-0 md:mt-4">
          <ul className="no-scrollbar flex gap-2 overflow-x-auto px-4 sm:px-6 md:px-0">
            {siblings.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/category/${c.slug}`}
                  aria-current={c.slug === category.slug ? "page" : undefined}
                  className={cn(
                    "inline-flex h-9 items-center whitespace-nowrap rounded-full border px-4 text-sm transition",
                    c.slug === category.slug ? "border-maroon-800 bg-maroon-800 font-medium text-ivory" : "border-cream-300 bg-white text-maroon-800 hover:border-maroon-700/50",
                  )}
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        )}
      </PageHeader>
      <div className="container-page pb-6 pt-3 md:py-8">
        {promos.length > 0 && (
          <div className="mb-6">
            <PromoBanners items={promos} compact />
          </div>
        )}
        <CatalogBrowser products={products} basePath={`/category/${category.slug}`} showSearch={false} />
      </div>
    </>
  );
}
