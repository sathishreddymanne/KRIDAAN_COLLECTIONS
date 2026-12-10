import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/format";
import { Lotus, LotusDivider } from "./Lotus";

interface Props {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  align?: "left" | "center";
  tone?: "dark" | "light";
  id?: string;
  className?: string;
}

export function SectionHeading({ eyebrow, title, description, href, linkLabel = "View all", align = "left", tone = "dark", id, className }: Props) {
  const center = align === "center";
  const light = tone === "light";
  return (
    <div className={cn("mb-6 flex items-end gap-4 md:mb-9", center ? "flex-col items-center text-center" : "justify-between", className)}>
      <div className={cn(center && "flex flex-col items-center")}>
        {eyebrow && (
          <p className={cn("mb-2 flex items-center gap-2 text-[0.76rem] font-semibold uppercase tracking-[0.24em]", light ? "text-cream-100" : "text-gold-600")}>
            <Lotus tone={light ? "foil" : "deep"} className="h-3.5 w-auto" />
            {eyebrow}
          </p>
        )}
        <h2 id={id} className={cn("text-[1.85rem] font-semibold leading-[1.1] md:text-[2.6rem]", light ? "text-ivory" : "text-maroon-800")}>
          {title}
        </h2>
        {center && <LotusDivider tone={light ? "foil" : "deep"} className="mt-3" />}
        {description && <p className={cn("mt-2 max-w-xl text-sm leading-relaxed md:text-[0.95rem]", light ? "text-ivory/75" : "text-muted")}>{description}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className={cn(
            "group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-medium underline-offset-4 hover:underline",
            light ? "text-gold-300" : "text-maroon-700",
            center && "mt-1",
          )}
        >
          {linkLabel}
          <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
