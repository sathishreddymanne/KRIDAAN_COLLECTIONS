import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import type { Promotion } from "@/types/catalog";
import { promotionHref } from "@/lib/content";
import { ScheduleGate } from "@/components/ui/ScheduleGate";
import { Lotus } from "@/components/ui/Lotus";

/** Wide promotion banners – on the home page ("Special Offers") and on top of category pages. */
export function PromoBanners({ items, compact = false }: { items: Promotion[]; compact?: boolean }) {
  if (!items.length) return null;
  return (
    <ul className={`grid gap-4 ${items.length > 1 && !compact ? "md:grid-cols-2" : ""}`}>
      {items.map((p) => (
        <ScheduleGate key={p.id} start={p.start} end={p.end} hideWhenExpired={p.hideWhenExpired}>
          <li>
            <Link
              href={promotionHref(p)}
              className={`bg-velvet group relative flex overflow-hidden rounded-3xl border border-gold-400/50 text-ivory shadow-soft transition hover:shadow-lift ${compact ? "min-h-28" : "min-h-44 md:min-h-56"}`}
            >
              {p.image && (
                <span className="absolute inset-y-0 right-0 w-[45%]">
                  <Image src={p.image} alt="" fill sizes="(min-width: 768px) 25vw, 45vw" className="object-cover" />
                  <span className="absolute inset-0 bg-gradient-to-r from-maroon-800 via-maroon-800/40 to-transparent" />
                </span>
              )}
              <span className="relative flex flex-col justify-center gap-1 p-5 md:p-8">
                <Lotus className="h-5 w-auto self-start opacity-90" />
                {p.discount ? (
                  <span className="text-gold-foil font-serif text-4xl font-bold leading-none md:text-5xl">{p.discount}% OFF</span>
                ) : null}
                <span className="font-serif text-2xl font-semibold leading-tight md:text-3xl">{p.title}</span>
                {p.subtitle && <span className="max-w-xs text-sm text-cream-100/90">{p.subtitle}</span>}
                <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-gold-300">
                  Shop the offer <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </span>
            </Link>
          </li>
        </ScheduleGate>
      ))}
    </ul>
  );
}
