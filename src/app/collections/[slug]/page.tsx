import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { PageHeader } from "@/components/ui/PageHeader";
import { categories, collections, getCollection, getCollectionProducts, summaries } from "@/lib/catalog";

export function generateStaticParams() {
  return collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const collection = getCollection(slug);
  if (!collection) return { title: "Collection not found" };
  return {
    title: collection.name,
    description: collection.description,
    alternates: { canonical: `/collections/${collection.slug}` },
  };
}

export default async function CollectionPage({ params }: PageProps<"/collections/[slug]">) {
  const { slug } = await params;
  const collection = getCollection(slug);
  if (!collection) notFound();
  const products = summaries(getCollectionProducts(collection));
  const usedCategories = new Set(products.map((p) => p.category));
  const filterCategories = categories.filter((c) => usedCategories.has(c.slug)).map((c) => ({ slug: c.slug, name: c.name }));

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Collections", href: "/shop" }, { label: collection.name }]}
        eyebrow={collection.tagline}
        title={collection.name}
        description={collection.description}
      />
      <div className="container-page py-6 md:py-10">
        <CatalogBrowser
          products={products}
          basePath={`/collections/${collection.slug}`}
          showSearch={false}
          categories={filterCategories.length > 1 ? filterCategories : undefined}
        />
      </div>
    </>
  );
}
