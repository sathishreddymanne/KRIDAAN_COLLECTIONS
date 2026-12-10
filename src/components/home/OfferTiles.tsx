import Link from "next/link";
import { promotionHref, promotionsFor } from "@/lib/content";
import { Lotus } from "@/components/ui/Lotus";
import { ScheduleGate } from "@/components/ui/ScheduleGate";

/** Big discount tiles ("50% OFF Sarees" …) – promotions placed on "Offer tiles" in the admin. */
export function OfferTiles() {
  const tiles = promotionsFor("tiles");
  if (!tiles.length) return null;
  return (
    <section aria-label="Offers" className="container-page pt-6 md:pt-10">
      <ul className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:grid md:grid-cols-4 md:gap-5 md:overflow-visible md:px-0">
        {tiles.map((o) => (
          <ScheduleGate key={o.id} start={o.start} end={o.end} hideWhenExpired={o.hideWhenExpired}>
            <li className="w-[42%] shrink-0 snap-start sm:w-[30%] md:w-auto">
              <Link
                href={promotionHref(o)}
                className="bg-velvet group relative flex h-full flex-col items-center overflow-hidden rounded-2xl border border-gold-400/50 px-3 pb-4 pt-3 text-center shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift md:rounded-3xl md:pb-5 md:pt-4"
              >
                <span className="pointer-events-none absolute inset-1.5 rounded-xl border border-gold-300/25 md:rounded-[1.25rem]" aria-hidden="true" />
                <Lotus className="h-5 w-auto opacity-90 md:h-6" />
                {o.discount ? (
                  <span className="mt-1 flex items-start leading-none">
                    <span className="text-gold-foil font-serif text-[2.6rem] font-bold md:text-6xl">{o.discount}</span>
                    <span className="mt-1 flex flex-col items-start pl-0.5 text-left md:mt-1.5">
                      <span className="text-gold-foil font-serif text-lg font-bold leading-none md:text-2xl">%</span>
                      <span className="text-[0.7rem] font-bold tracking-[0.12em] text-cream-100 md:text-sm">OFF</span>
                    </span>
                  </span>
                ) : (
                  <span className="text-gold-foil mt-2 font-serif text-[1.65rem] font-bold leading-tight md:mt-3 md:text-4xl">{o.title}</span>
                )}
                {o.discount ? <span className="mt-1.5 font-serif text-lg font-semibold leading-tight text-ivory md:text-2xl">{o.title}</span> : null}
                {o.subtitle && <span className="mt-1 text-[0.72rem] leading-snug text-cream-100/90 md:text-sm">{o.subtitle}</span>}
                <span className="mt-2.5 inline-flex h-7 items-center rounded-full bg-gold-foil px-3 text-[0.72rem] font-semibold text-maroon-950 transition group-hover:brightness-105 md:h-8 md:px-4 md:text-sm">
                  Shop now
                </span>
              </Link>
            </li>
          </ScheduleGate>
        ))}
      </ul>
    </section>
  );
}
