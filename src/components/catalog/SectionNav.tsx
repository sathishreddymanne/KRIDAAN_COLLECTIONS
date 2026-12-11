"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/format";

/**
 * Sticky row of section names for the Category page. The section currently on
 * screen is highlighted; tapping a name jumps to that section.
 */
export function SectionNav({ sections }: { sections: { slug: string; name: string }[] }) {
  const [active, setActive] = useState(sections[0]?.slug ?? "");
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      // a section counts as "current" once its heading reaches the upper part of the screen
      const barBottom = barRef.current?.getBoundingClientRect().bottom ?? 120;
      const offset = Math.max(barBottom + 24, window.innerHeight * 0.4);
      let current = sections[0]?.slug ?? "";
      for (const s of sections) {
        const el = document.getElementById(`sec-${s.slug}`);
        if (el && el.getBoundingClientRect().top <= offset) current = s.slug;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [sections]);

  // keep the highlighted name visible in the row
  useEffect(() => {
    const bar = barRef.current;
    const chip = bar?.querySelector<HTMLElement>(`[data-slug="${active}"]`);
    if (!bar || !chip) return;
    const target = chip.offsetLeft - bar.clientWidth / 2 + chip.offsetWidth / 2;
    bar.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [active]);

  return (
    <nav aria-label="Sections" data-autohide className="ui-toolbar sticky top-16 z-30 border-y border-cream-200 bg-ivory/95 backdrop-blur md:top-[4.75rem]">
      <div ref={barRef} className="no-scrollbar container-page flex gap-2 overflow-x-auto py-2.5">
        {sections.map((s) => (
          <a
            key={s.slug}
            data-slug={s.slug}
            href={`#sec-${s.slug}`}
            aria-current={active === s.slug ? "true" : undefined}
            className={cn(
              "inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full border px-4 text-sm transition",
              active === s.slug ? "border-maroon-800 bg-maroon-800 font-medium text-ivory shadow-soft" : "border-cream-300 bg-white text-maroon-800",
            )}
          >
            {s.name}
          </a>
        ))}
      </div>
    </nav>
  );
}
