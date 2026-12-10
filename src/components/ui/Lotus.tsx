import { useId } from "react";

interface Props {
  className?: string;
  /** "foil" = metallic gold gradient (for dark/crimson backgrounds); "deep" = darker gold for ivory backgrounds */
  tone?: "foil" | "deep";
  title?: string;
}

/** Gold lotus emblem from the KRIDAAN logo. */
export function Lotus({ className, tone = "foil", title }: Props) {
  const id = useId().replace(/:/g, "");
  const stops =
    tone === "foil"
      ? ["#fbe8ad", "#ecc66c", "#c9952f", "#f4d78c", "#b07b23"]
      : ["#d9ac52", "#c39234", "#9c6f20", "#c7983c", "#85591a"];
  return (
    <svg viewBox="0 0 100 64" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <defs>
        <linearGradient id={`lg${id}`} x1="0" y1="0" x2="0.35" y2="1">
          {stops.map((c, i) => (
            <stop key={c} offset={i / (stops.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <g fill={`url(#lg${id})`}>
        <path d="M50 3C59 15 61 30 50 45 39 30 41 15 50 3Z" />
        <path d="M49 45C43 32 33 22 20 19c2 15 12 24 29 26Z" />
        <path d="M51 45c6-13 16-23 29-26-2 15-12 24-29 26Z" />
        <path d="M47 47C35 40 19 36 4 38c10 9 26 13 43 9Z" />
        <path d="M53 47c12-7 28-11 43-9-10 9-26 13-43 9Z" />
        <path d="M28 54c14 6 30 6 44 0-14 3-30 3-44 0Z" />
      </g>
      <g fill="none" stroke="#6e3f0f" strokeOpacity="0.45" strokeWidth="1.1" strokeLinecap="round">
        <path d="M50 12v28" />
        <path d="M47 41C42 33 36 27 27 24" />
        <path d="M53 41c5-8 11-14 20-17" />
        <path d="M44 45c-9-3-20-5-31-4" />
        <path d="M56 45c9-3 20-5 31-4" />
      </g>
    </svg>
  );
}

/** Thin gold rule with a lotus in the centre – echoes the logo's ornaments. */
export function LotusDivider({ className, tone = "deep" }: { className?: string; tone?: "foil" | "deep" }) {
  return (
    <span className={`flex items-center justify-center gap-3 ${className ?? ""}`} aria-hidden="true">
      <span className={`h-px w-12 bg-gradient-to-r from-transparent ${tone === "foil" ? "to-gold-300" : "to-gold-500"}`} />
      <Lotus tone={tone} className="h-4 w-auto" />
      <span className={`h-px w-12 bg-gradient-to-l from-transparent ${tone === "foil" ? "to-gold-300" : "to-gold-500"}`} />
    </span>
  );
}
