import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import type { FeaturedCollection } from "@/types/catalog";

export function FeaturedCollections({ cards }: { cards: FeaturedCollection[] }) {
  if (!cards.length) return null;
  return (
    <div className="-mx-4 sm:-mx-6 md:mx-0">
      <ul className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 sm:px-6 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
        {cards.map((c) => (
          <li key={c.href} className="w-[78vw] max-w-sm shrink-0 snap-start md:w-auto md:max-w-none">
            <Link href={c.href} className="group relative block aspect-[4/5] overflow-hidden rounded-3xl bg-maroon-900 shadow-soft">
              <Image
                src={c.image}
                alt=""
                fill
                sizes="(min-width: 768px) 33vw, 78vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-maroon-950/90 via-maroon-950/20 to-transparent" />
              <span className="absolute inset-3 rounded-[1.25rem] border border-gold-300/40" aria-hidden="true" />
              <span className="absolute inset-x-0 bottom-0 p-6 text-ivory">
                <span className="block text-[0.74rem] font-semibold uppercase tracking-[0.24em] text-cream-100">Collection</span>
                <span className="mt-1 block font-serif text-3xl font-semibold leading-tight">{c.title}</span>
                <span className="mt-1 block text-sm text-ivory/80">{c.subtitle}</span>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-gold-300">
                  Explore <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
