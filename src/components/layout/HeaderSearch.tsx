"use client";

import Form from "next/form";
import { Search } from "lucide-react";
import { cn } from "@/lib/format";

interface Props {
  className?: string;
  size?: "md" | "lg";
  placeholder?: string;
  defaultValue?: string;
  /** needed when two search boxes are on one page */
  id?: string;
  /** "header" = bright pill on the crimson header (phones) */
  tone?: "default" | "header";
}

/** Search box that navigates to /search?q=… (works even before JS loads). */
export function HeaderSearch({ className, size = "md", placeholder = "Search sarees, kurtis, colours…", defaultValue, id, tone = "default" }: Props) {
  const inputId = id ?? `search-${size}`;
  return (
    <Form
      action="/search"
      role="search"
      className={cn("relative", className)}
      // close the phone keyboard once the search is sent
      onSubmit={(e) => {
        const input = e.currentTarget.querySelector("input");
        input?.blur();
      }}
    >
      <label htmlFor={inputId} className="sr-only">
        Search products
      </label>
      <input
        id={inputId}
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="search"
        className={cn(
          "w-full rounded-full border bg-white text-ink transition focus:outline-none focus:ring-2",
          tone === "header"
            ? "border-gold-300 pl-10 pr-3 shadow-[0_2px_10px_-2px_rgb(0_0_0/0.35)] ring-1 ring-gold-400/50 placeholder:text-maroon-800/60 focus:border-gold-400 focus:ring-gold-300"
            : "ui-glass-input border-cream-300 pl-11 pr-4 placeholder:text-muted/70 shadow-[inset_0_1px_2px_rgb(58_9_20/0.05)] focus:border-gold-500 focus:ring-gold-300/60",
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
