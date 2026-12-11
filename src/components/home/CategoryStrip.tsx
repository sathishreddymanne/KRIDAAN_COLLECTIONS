import Link from "next/link";
import Image from "next/image";
import { getCategory, getCategoryImage, leafCategories, topCategories } from "@/lib/catalog";
import type { Category } from "@/types/catalog";
import { AutoScrollRow } from "@/components/ui/AutoScrollRow";

/**
 * App-style category bar right under the banner:
 *  1) big tabs  – All · Sarees · Women · Kids
 *  2) a scrollable row of round category icons
 * Names and photos come from content/categories.json (editable in the admin);
 * the big tabs can have their own short names (homepage.json → tabLabels / allLabel).
 */
/** "Women's Fashion" → "Women", "Kids Fashion" → "Kids" (short tab labels) */
const short = (name: string) => name.replace(/(['’]s)? Fashion$/i, "") || name;

export function CategoryStrip({ tabs: tabSlugs, tabLabels = [], allLabel }: { tabs?: string[]; tabLabels?: string[]; allLabel?: string } = {}) {
  const chosen = (tabSlugs ?? [])
    .map((s, i) => ({ c: getCategory(s), label: tabLabels[i]?.trim() ?? "" }))
    .filter((x): x is { c: Category; label: string } => !!x.c);
  const top = (chosen.length ? chosen : topCategories.map((c) => ({ c, label: "" }))).slice(0, 3);
  const tabs = [
    { label: allLabel?.trim() || "All", href: "/shop", image: getCategoryImage(leafCategories[0] ?? top[0].c), active: true },
    ...top.map(({ c, label }) => ({ label: label || short(c.name), href: `/category/${c.slug}`, image: getCategoryImage(c), active: false })),
  ];

  return (
    <nav aria-label="Shop by category" className="border-b border-cream-200 bg-gradient-to-b from-cream-100 to-ivory">
      {/* 1. tabs */}
      <ul className="container-page grid grid-cols-4 gap-2.5 pt-3 sm:gap-4 md:pt-5 lg:mx-auto lg:max-w-3xl">
        {tabs.map((t) => (
          <li key={t.label}>
            <Link href={t.href} className="group flex flex-col items-center gap-1" aria-current={t.active ? "page" : undefined}>
              <span
                className={`relative block h-11 w-full overflow-hidden rounded-xl border bg-gradient-to-b from-gold-200/70 to-cream-200 shadow-soft transition sm:h-14 ${
                  t.active ? "border-maroon-700 ring-2 ring-maroon-700/15" : "border-gold-300/60 group-hover:border-gold-500"
                }`}
              >
                <Image src={t.image} alt="" fill sizes="(min-width: 1024px) 180px, 24vw" className="object-cover object-[50%_25%] transition duration-500 group-hover:scale-105" />
              </span>
              <span className={`relative pb-1 text-[0.8rem] sm:text-sm ${t.active ? "font-semibold text-maroon-800" : "text-ink/80"}`}>
                {t.label}
                {t.active && <span className="absolute inset-x-0 -bottom-px h-[2.5px] rounded-full bg-maroon-700" />}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* 2. round category icons – drift slowly so shoppers see there are more */}
      <AutoScrollRow label="Categories" className="mt-2 pb-3.5 pt-2.5 md:pb-5" listClassName="gap-3.5 sm:gap-5">
        {leafCategories.map((c) => (
          <li key={c.slug} className="w-[4.6rem] shrink-0 first:ml-4 sm:w-[5.5rem] sm:first:ml-6">
            <Link href={`/category/${c.slug}`} className="group flex flex-col items-center text-center">
              <span className="relative block size-[4.1rem] overflow-hidden rounded-full border-2 border-gold-300/80 bg-cream-100 p-[2px] shadow-soft transition group-hover:border-gold-500 sm:size-[4.75rem]">
                <span className="relative block size-full overflow-hidden rounded-full">
                  <Image src={getCategoryImage(c)} alt="" fill sizes="80px" className="object-cover transition duration-500 group-hover:scale-110" />
                </span>
              </span>
              <span className="mt-1.5 line-clamp-2 text-[0.72rem] leading-tight text-ink/85 sm:text-[0.8rem]">{c.name}</span>
            </Link>
          </li>
        ))}
      </AutoScrollRow>
    </nav>
  );
}
