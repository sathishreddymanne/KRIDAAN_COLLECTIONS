import Form from "next/form";
import { Search } from "lucide-react";
import { cn } from "@/lib/format";

interface Props {
  className?: string;
  size?: "md" | "lg";
  placeholder?: string;
  defaultValue?: string;
}

/** Search box that navigates to /search?q=… (works even before JS loads). */
export function HeaderSearch({ className, size = "md", placeholder = "Search sarees, kurtis, colours…", defaultValue }: Props) {
  return (
    <Form action="/search" role="search" className={cn("relative", className)}>
      <label htmlFor={`search-${size}`} className="sr-only">
        Search products
      </label>
      <input
        id={`search-${size}`}
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="search"
        className={cn(
          "ui-glass-input w-full rounded-full border border-cream-300 bg-white pl-11 pr-4 text-ink placeholder:text-muted/70 shadow-[inset_0_1px_2px_rgb(58_9_20/0.05)] transition focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-300/60",
          size === "lg" ? "h-12 text-base" : "h-10 text-sm",
        )}
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute left-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-maroon-700"
      >
        <Search className="size-[18px]" aria-hidden="true" />
      </button>
    </Form>
  );
}
