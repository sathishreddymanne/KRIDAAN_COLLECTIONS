"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-page flex flex-col items-center py-20 text-center md:py-28">
      <h1 className="text-[2rem] font-semibold text-maroon-800 md:text-5xl">Something went wrong</h1>
      <p className="mt-3 max-w-md text-muted">Sorry – this page could not be loaded. Please try again.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="h-12 rounded-full bg-maroon-800 px-6 text-sm font-medium text-ivory">
          Try again
        </button>
        <Link href="/" className="inline-flex h-12 items-center rounded-full border border-maroon-700 px-6 text-sm font-medium text-maroon-800">
          Back to home
        </Link>
      </div>
    </div>
  );
}
