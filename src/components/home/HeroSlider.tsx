"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { isVisible } from "@/lib/schedule";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/format";
import { Lotus } from "@/components/ui/Lotus";

export interface HeroSlideView {
  eyebrow: string;
  title: string;
  text: string;
  cta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  photo?: boolean;
  start?: string | null;
  end?: string | null;
  desktopSrcSet: string;
  mobileSrcSet: string;
  img: React.ImgHTMLAttributes<HTMLImageElement>;
}

const INTERVAL = 6500;

const noop = () => () => {};

export function HeroSlider({ slides: allSlides }: { slides: HeroSlideView[] }) {
  // dated banners appear only between their start and end dates (checked in the browser)
  const client = useSyncExternalStore(noop, () => true, () => false);
  const slides = allSlides.filter((s) => !(s.start || s.end) || (client && isVisible(s.start, s.end)));
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback((i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const n = track.children.length;
    const idx = (i + n) % n;
    track.scrollTo({ left: idx * track.clientWidth, behavior: "smooth" });
    setActive(idx);
  }, []);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      if (document.visibilityState === "visible") goTo(active + 1);
    }, INTERVAL);
    return () => clearInterval(t);
  }, [active, paused, goTo, slides.length]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured offers"
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onFocus={() => setPaused(true)}
    >
      <div
        ref={trackRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          const i = Math.round(el.scrollLeft / el.clientWidth);
          if (i !== active) setActive(i);
        }}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        {slides.map((s, i) => (
          <div
            key={s.title}
            className="relative aspect-[3/2] w-full shrink-0 snap-center overflow-hidden bg-maroon-900 sm:aspect-[2/1] md:aspect-[5/2] lg:aspect-[4/1] lg:max-h-[24rem]"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}`}
          >
            <picture>
              <source media="(min-width: 768px)" srcSet={s.desktopSrcSet} />
              <source media="(max-width: 767px)" srcSet={s.mobileSrcSet} />
              <img {...s.img} alt="" className={cn("absolute inset-0 size-full object-cover", s.photo && "object-top")} />
            </picture>
            <div
              className={cn(
                "absolute inset-0 md:bg-gradient-to-r md:from-maroon-950/90 md:via-maroon-950/55 md:to-transparent",
                s.photo
                  ? "bg-gradient-to-t from-maroon-950/80 via-transparent via-25% to-transparent"
                  : "bg-gradient-to-t from-maroon-950/95 via-maroon-950/45 to-transparent",
              )}
            />
            <div className="container-page absolute inset-0 flex items-end pb-9 md:items-center md:pb-0">
              <div className={cn("max-w-xl text-ivory", i === active && "animate-fade-up")}>
                <Lotus className="mb-2 hidden h-8 w-auto lg:block" />
                <p className={cn(s.photo && "max-md:hidden")}>
                <span className="ornament text-[0.76rem] font-semibold uppercase tracking-[0.26em] text-cream-100 before:hidden">{s.eyebrow}</span>
                </p>
                {i === 0 ? (
                  <h1 className={cn("text-gold-foil mt-1.5 pb-0.5 text-[1.75rem] font-semibold leading-[1.05] sm:text-4xl md:mt-2 lg:text-[3.1rem]", s.photo && "max-md:sr-only")}>{s.title}</h1>
                ) : (
                  <h2 className={cn("text-gold-foil mt-1.5 pb-0.5 text-[1.75rem] font-semibold leading-[1.05] sm:text-4xl md:mt-2 lg:text-[3.1rem]", s.photo && "max-md:sr-only")}>{s.title}</h2>
                )}
                <p className="mt-2 hidden max-w-md text-[0.95rem] leading-relaxed text-ivory/90 md:line-clamp-2 lg:text-base">{s.text}</p>
                <div className={cn("mt-3 flex flex-wrap gap-2.5 md:mt-5 md:gap-3", s.photo && "max-md:mt-0")}>
                  <Link
                    href={s.cta.href}
                    className="bg-gold-foil inline-flex h-10 items-center rounded-full px-5 text-sm font-semibold md:h-12 md:px-6 md:text-[0.95rem] text-maroon-950 transition hover:brightness-105 active:scale-[0.98]"
                  >
                    {s.cta.label}
                  </Link>
                  {s.secondaryCta && (
                    <Link
                      href={s.secondaryCta.href}
                      className="ui-glass-dark inline-flex h-10 items-center rounded-full border border-gold-300/60 px-5 text-sm font-medium md:h-12 md:px-6 md:text-[0.95rem] text-ivory backdrop-blur-sm transition hover:bg-ivory/10"
                    >
                      {s.secondaryCta.label}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {slides.length > 1 && (
        <>
          <div className="absolute inset-x-0 bottom-1.5 flex justify-center gap-2 md:bottom-3">
            {slides.map((s, i) => (
              <button
                key={s.title}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show slide ${i + 1}`}
                aria-current={i === active}
                className="grid h-6 place-items-center px-0.5"
              >
                <span className={cn("block h-1.5 rounded-full bg-ivory transition-all", i === active ? "w-7 bg-gold-300" : "w-1.5 opacity-60")} />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => goTo(active - 1)}
            aria-label="Previous slide"
            className="absolute left-4 top-1/2 hidden size-11 -translate-y-1/2 place-items-center ui-glass-dark rounded-full border border-ivory/30 bg-maroon-950/30 text-ivory backdrop-blur transition hover:bg-maroon-950/60 lg:grid"
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => goTo(active + 1)}
            aria-label="Next slide"
            className="absolute right-4 top-1/2 hidden size-11 -translate-y-1/2 place-items-center ui-glass-dark rounded-full border border-ivory/30 bg-maroon-950/30 text-ivory backdrop-blur transition hover:bg-maroon-950/60 lg:grid"
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </>
      )}
    </section>
  );
}
