import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import { categories, childrenOf, getAllProducts, sortFeatured, summaries, topCategories } from "@/lib/catalog";
import { appearance, navigation } from "@/lib/content";
import Image from "next/image";
import logoImage from "../../../public/images/brand/kridaan-logo-mark.webp";
import { HeaderSearch } from "./HeaderSearch";
import { WishlistLink } from "./WishlistLink";
import { MobileMenu } from "./MobileMenu";
import { MobileSearch } from "./MobileSearch";

// "Shop" dropdown: each top category with subcategories gets a column; the rest share one.
const withKids = topCategories.filter((t) => childrenOf(t.slug).length);
const alone = topCategories.filter((t) => !childrenOf(t.slug).length);
const megaGroups = [
  ...withKids.map((t) => ({ title: t.name, href: `/category/${t.slug}`, items: childrenOf(t.slug) })),
  ...(alone.length ? [{ title: withKids.length ? "More to explore" : "Categories", href: "/shop", items: alone }] : []),
];
const menuCategories = categories.map((c) => ({ slug: c.slug, name: c.name, child: Boolean(c.parent) }));
// lightweight lists for the phone search suggestions
const suggestProducts = summaries(sortFeatured(getAllProducts())).map((p) => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  image: p.image,
  price: p.price,
  category: p.category,
  categoryName: p.categoryName,
  searchText: p.searchText,
}));
const suggestCategories = categories.map((c) => ({ id: c.slug, name: c.name, searchText: c.name.toLowerCase() }));
const mainNav = [{ label: "Shop", href: "/shop", mega: true as const }, ...navigation.header];

export function Header() {
  return (
    <header data-style={appearance.headerStyle} className="ui-header bg-velvet sticky top-0 z-40 border-b border-gold-500/40 shadow-[0_6px_24px_-12px_rgb(34_4_10/0.7)]">
      <div className="container-page grid h-16 grid-cols-[auto_auto_1fr] items-center gap-1.5 md:h-[4.75rem] md:grid-cols-[auto_1fr_auto] lg:gap-6">
        <div className="lg:hidden">
          <MobileMenu categories={menuCategories} />
        </div>

        <Link
          href="/"
          className="flex flex-col items-center justify-self-start rounded-md"
          aria-label="KRIDAAN Collections – home"
        >
          {/* Brand mark cut out of the supplied logo (lotus, arc, lady, "Kridaan") – see scripts/extract-logo-mark.py */}
          {appearance.logo ? (
            <span className="relative block h-[3.45rem] w-[5.4rem] md:h-[4.05rem] md:w-[6.4rem]">
              <Image src={appearance.logo} alt="" fill priority sizes="105px" className="object-contain drop-shadow-[0_1px_2px_rgb(0_0_0/0.35)]" />
            </span>
          ) : (
            <Image
              src={logoImage}
              alt=""
              priority
              sizes="(min-width: 768px) 105px, 90px"
              className="h-[3.45rem] w-auto drop-shadow-[0_1px_2px_rgb(0_0_0/0.35)] md:h-[4.05rem]"
            />
          )}
          {appearance.logoSubtitle && (
            <span className="text-gold-foil -mt-0.5 font-serif text-[0.6rem] leading-none font-bold tracking-[0.34em] pl-[0.34em] uppercase md:text-[0.68rem]">
              {appearance.logoSubtitle}
            </span>
          )}
        </Link>

        <nav aria-label="Main" className="hidden items-center justify-center gap-0.5 lg:flex">
          {mainNav.map((item) =>
            "mega" in item ? (
              <div key={item.href} className="group relative">
                <Link
                  href={item.href}
                  className="flex items-center gap-1 rounded-full px-3 py-2 text-[0.95rem] font-medium text-ivory/90 transition hover:text-gold-300"
                >
                  {item.label}
                  <ChevronDown className="size-4 transition group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden="true" />
                </Link>
                <div className="invisible absolute left-0 top-full z-50 w-[36rem] translate-y-2 pt-3 opacity-0 transition duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  <div className="ui-glass grid grid-cols-2 gap-x-3 gap-y-1 rounded-2xl border border-cream-200 bg-cream-50 p-3 shadow-lift">
                    {megaGroups.map((g) => (
                      <div key={g.title}>
                        <Link href={g.href} className="block px-3 pb-1 pt-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-gold-600 hover:text-maroon-700">{g.title}</Link>
                        {g.items.map((c) => (
                          <Link key={c.slug} href={`/category/${c.slug}`} className="block rounded-xl px-3 py-2 transition hover:bg-cream-100">
                            <span className="block font-serif text-lg font-semibold leading-tight text-maroon-800">{c.name}</span>
                            <span className="block text-xs text-muted">{c.tagline}</span>
                          </Link>
                        ))}
                      </div>
                    ))}
                    <Link href="/shop" className="bg-velvet col-span-2 mt-1 flex items-center justify-between rounded-xl px-4 py-2.5 text-ivory transition hover:brightness-110">
                      <span className="font-serif text-lg font-semibold">Shop everything</span>
                      <span className="text-xs text-gold-200">All sarees, fabrics &amp; fashion →</span>
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap rounded-full px-3 py-2 text-[0.95rem] font-medium text-ivory/90 transition hover:text-gold-300"
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex min-w-0 items-center justify-end gap-1 md:col-start-3 md:gap-2">
          {/* Phones: a bright rounded search box right next to the logo */}
          <MobileSearch products={suggestProducts} categories={suggestCategories} className="flex-1 md:hidden" />
          <HeaderSearch className="hidden w-56 md:block lg:hidden xl:block xl:w-60" />
          <Link
            href="/search"
            aria-label="Search products"
            title="Search products"
            className="flex min-w-11 flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1 text-gold-300 transition hover:bg-white/10 hidden lg:flex xl:hidden"
          >
            <Search className="size-[21px]" strokeWidth={1.7} aria-hidden="true" />
            <span className="hidden text-[0.66rem] font-medium leading-none text-ivory/90 md:block">Search</span>
          </Link>
          <WishlistLink />
        </div>
      </div>
    </header>
  );
}
