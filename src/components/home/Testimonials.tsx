import { Quote } from "lucide-react";
import type { Testimonial } from "@/types/catalog";

/** Real customer words entered by the owner in the admin – nothing is shown when the list is empty. */
export function Testimonials({ items }: { items: Testimonial[] }) {
  const list = items.filter((t) => t.text?.trim() && t.name?.trim());
  if (!list.length) return null;
  return (
    <ul className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto scroll-px-4 px-4 sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
      {list.map((t, i) => (
        <li key={i} className="w-[82vw] max-w-sm shrink-0 snap-start rounded-3xl border border-cream-200 bg-white p-6 shadow-soft md:w-auto md:max-w-none">
          <Quote className="size-7 text-gold-500" aria-hidden="true" />
          <p className="mt-3 leading-relaxed text-ink/85">{t.text}</p>
          <p className="mt-4 font-serif text-lg font-semibold text-maroon-800">{t.name}</p>
          {t.place && <p className="text-xs text-muted">{t.place}</p>}
        </li>
      ))}
    </ul>
  );
}
