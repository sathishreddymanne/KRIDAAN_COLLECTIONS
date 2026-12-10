import Link from "next/link";
import Image from "next/image";
import { AFFORDABLE_PRICE_LIMIT } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

export function AffordableBanner({ eyebrow, title, text }: { eyebrow?: string; title?: string; text?: string } = {}) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-cream-100 shadow-soft md:grid md:grid-cols-2 md:items-center">
      <div className="relative aspect-[9/7] md:order-2 md:aspect-auto md:h-full md:min-h-[22rem]">
        <Image src="/images/banners/affordable-stack-mobile.webp" alt="" fill sizes="100vw" className="object-cover md:hidden" />
        <Image src="/images/banners/affordable-stack.webp" alt="" fill sizes="50vw" className="hidden object-cover object-right md:block" />
      </div>
      <div className="relative p-6 md:p-12">
        <p className="text-[0.7rem] font-medium uppercase tracking-[0.3em] text-gold-600">{eyebrow || "Affordable Collections"}</p>
        <h2 className="mt-2 text-[2rem] font-semibold leading-tight text-maroon-800 md:text-5xl">
          {title && !/₹\s?1,999/.test(title) ? (
            title
          ) : (
            <>
              Beautiful styles under <span className="whitespace-nowrap italic text-gold-600">{formatPrice(AFFORDABLE_PRICE_LIMIT)}</span>
            </>
          )}
        </h2>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted md:text-base">
          {text ||
            "Everyday sarees, kurtis, dress materials and kids wear chosen for quality and comfort – at prices the whole family will love. Buying in bulk? Ask us for wholesale rates."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/collections/affordable"
            className="inline-flex h-12 items-center rounded-full bg-maroon-800 px-6 text-[0.95rem] font-medium text-ivory shadow-soft transition hover:bg-maroon-700"
          >
            Shop the collection
          </Link>
          <Link
            href="/shop?price=under-1000"
            className="inline-flex h-12 items-center rounded-full border border-maroon-700/40 px-6 text-[0.95rem] font-medium text-maroon-800 transition hover:border-maroon-700"
          >
            Under ₹1,000
          </Link>
        </div>
      </div>
    </div>
  );
}
