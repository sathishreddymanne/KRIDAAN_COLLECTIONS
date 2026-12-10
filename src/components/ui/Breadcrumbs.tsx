import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items, tone = "dark" }: { items: Crumb[]; tone?: "dark" | "light" }) {
  const light = tone === "light";
  return (
    <nav aria-label="Breadcrumb" className={light ? "text-xs text-ivory/70" : "text-xs text-muted"}>
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((c, i) => (
          <li key={`${c.label}-${i}`} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3 text-gold-500" aria-hidden="true" />}
            {c.href ? (
              <Link href={c.href} className={light ? "hover:text-gold-200 hover:underline" : "hover:text-maroon-700 hover:underline"}>
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className={light ? "line-clamp-1 text-gold-200" : "line-clamp-1 text-ink"}>
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
