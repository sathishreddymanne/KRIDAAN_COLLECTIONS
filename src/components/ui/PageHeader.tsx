import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "./Breadcrumbs";
import { Lotus } from "./Lotus";

interface Props {
  crumbs: Crumb[];
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}

/** Crimson-velvet page banner with gold title – mirrors the brand logo. */
export function PageHeader({ crumbs, eyebrow, title, description, children }: Props) {
  return (
    <div className="bg-velvet relative overflow-hidden border-b border-gold-500/40">
      <Lotus className="pointer-events-none absolute -right-6 -top-2 h-40 w-auto opacity-[0.08] md:right-10 md:h-56" />
      <div className="container-page relative py-7 md:py-12">
        <Breadcrumbs items={crumbs} tone="light" />
        {eyebrow && (
          <p className="mt-4 flex items-center gap-2 text-[0.78rem] font-semibold uppercase tracking-[0.24em] text-cream-100">
            <Lotus className="h-3.5 w-auto" />
            {eyebrow}
          </p>
        )}
        <h1 className="text-gold-foil mt-1 pb-1 text-[2.3rem] font-semibold leading-tight md:text-[3.3rem]">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ivory/80 md:text-base">{description}</p>}
        {children}
      </div>
    </div>
  );
}
