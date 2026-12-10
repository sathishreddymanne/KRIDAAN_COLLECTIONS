"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, Eye, X } from "lucide-react";
import type { ProductSummary } from "@/types/catalog";
import { availabilityLabel, cn } from "@/lib/format";
import { ProductImage } from "./ProductImage";
import { PriceTag } from "./PriceTag";
import { WishlistButton } from "./WishlistButton";
import { WhatsAppEnquiryButton } from "./ProductActions";

/** Small eye button on a product card that opens a quick-view popup. */
export function QuickViewButton({ product, className }: { product: ProductSummary; className?: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        aria-label={`Quick view: ${product.name}`}
        title="Quick view"
        className={cn(
          "ui-glass-btn grid size-9 place-items-center rounded-full bg-ivory/90 text-maroon-800 shadow-soft transition hover:scale-105 active:scale-95",
          className,
        )}
      >
        <Eye className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />
      </button>

      <dialog
        ref={dialogRef}
        aria-label={`Quick view: ${product.name}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) close(); // tap outside the box
        }}
        className="ui-quickview m-auto w-[min(56rem,calc(100vw-1.5rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl bg-ivory p-0 text-ink shadow-lift backdrop:bg-maroon-950/55 backdrop:backdrop-blur-[2px]"
      >
        <div className="grid gap-5 p-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] sm:gap-7 sm:p-6">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-cream-100 max-sm:mx-auto max-sm:w-3/4">
            <ProductImage src={product.image} alt={product.name} fill sizes="(min-width: 640px) 26rem, 75vw" className="object-cover" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-start justify-between gap-3">
              <p className="pt-1 text-xs font-medium uppercase tracking-[0.16em] text-gold-600">{product.categoryName}</p>
              <button
                type="button"
                onClick={close}
                aria-label="Close quick view"
                className="-mr-1 -mt-1 grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-cream-100"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <h2 className="mt-1 text-2xl font-semibold leading-tight text-maroon-900 md:text-3xl">{product.name}</h2>
            <PriceTag price={product.price} originalPrice={product.originalPrice} size="lg" className="mt-3" />
            <p className={cn("mt-2 text-sm font-medium", product.availability === "out_of_stock" ? "text-muted" : "text-success")}>
              {availabilityLabel[product.availability]}
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <WhatsAppEnquiryButton product={product} className="w-full" />
              <div className="flex gap-2.5">
                <WishlistButton productId={product.id} productName={product.name} variant="full" className="flex-1" />
                <Link
                  href={`/product/${product.slug}`}
                  onClick={close}
                  className="inline-flex h-12 flex-1 items-center justify-center gap-1.5 rounded-full border border-maroon-700 px-4 text-[0.95rem] font-medium text-maroon-800 transition hover:bg-maroon-800 hover:text-ivory"
                >
                  Full details <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
