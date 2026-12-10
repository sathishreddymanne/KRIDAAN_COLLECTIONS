import { cn } from "@/lib/format";
import { Lotus } from "@/components/ui/Lotus";

interface LogoProps {
  /** "light" = for crimson/dark backgrounds (gold foil); "dark" = for ivory backgrounds */
  tone?: "dark" | "light";
  className?: string;
  compact?: boolean;
  size?: "md" | "lg";
  /** lotus above the wordmark, as in the original logo */
  stacked?: boolean;
}

/** KRIDAAN wordmark: gold lotus + script "Kridaan" + COLLECTIONS – matches the brand logo. */
export function Logo({ tone = "light", className, compact = false, size = "md", stacked = false }: LogoProps) {
  const onDark = tone === "light";
  return (
    <span className={cn("inline-flex items-center", stacked ? "flex-col gap-0" : "gap-1.5", className)}>
      <Lotus
        tone={onDark ? "foil" : "deep"}
        className={cn(
          "w-auto shrink-0 drop-shadow-[0_1px_1px_rgb(0_0_0/0.25)]",
          stacked ? "h-14 md:h-16" : size === "lg" ? "h-10 md:h-12" : "h-7 md:h-9",
          compact && "max-[359px]:hidden",
        )}
      />
      <span className="flex flex-col items-center leading-none">
        <span
          className={cn(
            "font-script pr-1 leading-[0.95]",
            onDark ? "text-gold-foil" : "text-gold-deep",
            size === "lg" ? "text-[3.1rem] md:text-[3.6rem]" : "text-[2.15rem] md:text-[2.55rem]",
          )}
        >
          Kridaan
        </span>
        <span
          className={cn(
            "-mt-0.5 font-sans font-medium uppercase",
            onDark ? "text-gold-300" : "text-gold-600",
            size === "lg" ? "text-[0.62rem] tracking-[0.5em]" : "text-[0.5rem] tracking-[0.46em] md:text-[0.55rem]",
          )}
        >
          Collections
        </span>
      </span>
      <span className="sr-only">KRIDAAN Collections</span>
    </span>
  );
}
