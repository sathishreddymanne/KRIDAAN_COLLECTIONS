import Link from "next/link";
import Image from "next/image";
import { leafCategories as categories, getCategoryImage, getProductsByCategory } from "@/lib/catalog";

export function CategoryShowcase() {
  return (
    <ul className="grid grid-cols-4 gap-x-3 gap-y-5 sm:gap-x-5 lg:grid-cols-8 lg:gap-x-6">
      {categories.map((c) => {
        const count = getProductsByCategory(c.slug).length;
        return (
          <li key={c.slug}>
            <Link href={`/category/${c.slug}`} className="group flex flex-col items-center text-center">
              <span className="relative block aspect-[3/4] w-full overflow-hidden rounded-t-full border-2 border-gold-300/70 bg-cream-100 p-[3px] shadow-soft transition group-hover:border-gold-500">
                <span className="relative block size-full overflow-hidden rounded-t-full">
                  <Image
                    src={getCategoryImage(c)}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 140px, 24vw"
                    className="object-cover transition duration-700 group-hover:scale-110"
                  />
                </span>
              </span>
              <span className="mt-2 font-serif text-[0.92rem] font-semibold leading-tight text-maroon-800 sm:text-base md:text-lg">{c.name}</span>
              <span className="hidden text-[0.7rem] text-muted sm:block">{count} styles</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
