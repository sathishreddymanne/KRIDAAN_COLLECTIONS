"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { POPULAR_SEARCHES } from "@/lib/filters";

function Full() {
  return (
    <>
      <h1 className="mb-4 mt-2 text-[2rem] font-semibold leading-tight text-maroon-800 md:text-5xl">Search the collection</h1>
      <div className="mb-5 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">Popular:</span>
        {POPULAR_SEARCHES.map((p) => (
          <Link key={p} href={`/search?q=${encodeURIComponent(p)}`} className="rounded-full bg-cream-100 px-3 py-1.5 text-maroon-800 transition hover:bg-cream-200">
            {p}
          </Link>
        ))}
      </div>
    </>
  );
}

function Intro() {
  const q = useSearchParams()?.get("q")?.trim();
  if (!q) return <Full />;
  // With a search: one small line, so results start right away.
  return (
    <h1 className="mb-3 truncate text-base text-muted md:text-lg">
      Results for <span className="font-semibold text-maroon-800">“{q}”</span>
    </h1>
  );
}

/** Title for /search: full intro when empty, a compact line once there is a query. */
export function SearchIntro() {
  return (
    <Suspense fallback={<div className="h-8" />}>
      <Intro />
    </Suspense>
  );
}
