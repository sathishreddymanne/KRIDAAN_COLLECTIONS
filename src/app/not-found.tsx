import Link from "next/link";
import { HeaderSearch } from "@/components/layout/HeaderSearch";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center py-20 text-center md:py-28">
      <p className="font-serif text-7xl font-semibold text-gold-400">404</p>
      <h1 className="mt-3 text-[2rem] font-semibold text-maroon-800 md:text-5xl">This page has wandered off</h1>
      <p className="mt-3 max-w-md text-muted">
        The product or page you are looking for may have been moved or is no longer available. Try searching our collection.
      </p>
      <HeaderSearch size="lg" className="mt-7 w-full max-w-md" />
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="inline-flex h-12 items-center rounded-full bg-maroon-800 px-6 text-sm font-medium text-ivory">
          Back to home
        </Link>
        <Link href="/shop" className="inline-flex h-12 items-center rounded-full border border-maroon-700 px-6 text-sm font-medium text-maroon-800">
          Shop all products
        </Link>
      </div>
    </div>
  );
}
