"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AlertCircle, ShoppingCart, Trash2, X } from "lucide-react";
import type { ProductSummary } from "@/types/catalog";
import { useIsClient, useWishlist } from "@/lib/wishlist";
import { formatPrice, cn } from "@/lib/format";
import { photoLinks, productUrl, whatsappUrl, wishlistEnquiryMessage } from "@/lib/whatsapp";
import { ProductImage } from "@/components/product/ProductImage";
import { PriceTag } from "@/components/product/PriceTag";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { toast } from "@/lib/toast";

export function WishlistView({ products }: { products: ProductSummary[] }) {
  const isClient = useIsClient();
  const { items, remove, clear } = useWishlist();
  const [confirmClear, setConfirmClear] = useState(false);
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const resolved = items.map((e) => ({ entry: e, product: byId.get(e.id) }));
  const missing = resolved.filter((r) => !r.product);
  const found = resolved.filter((r): r is { entry: typeof r.entry; product: ProductSummary } => !!r.product);
  const available = found.filter((r) => r.product.availability !== "out_of_stock").map((r) => r.product);
  const unavailable = found.filter((r) => r.product.availability === "out_of_stock").map((r) => r.product);
  const total = available.reduce((s, p) => s + p.price, 0);

  if (!isClient) {
    return (
      <div className="grid gap-4" aria-busy="true" aria-label="Loading cart">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl bg-cream-100" />
        ))}
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-dashed border-cream-300 bg-cream-50 px-6 py-16 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-maroon-100 text-maroon-700">
          <ShoppingCart className="size-7" strokeWidth={1.5} aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-3xl font-semibold text-maroon-800">Your cart is empty</h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
          Tap the cart or heart on any product to add it here. Then send your whole cart to us on WhatsApp in one tap.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/collections/trending" className="inline-flex h-12 items-center rounded-full bg-maroon-800 px-6 text-sm font-medium text-ivory">
            Explore trending
          </Link>
          <Link href="/shop" className="inline-flex h-12 items-center rounded-full border border-maroon-700 px-6 text-sm font-medium text-maroon-800">
            Browse all products
          </Link>
        </div>
      </div>
    );
  }

  const origin = window.location.origin;
  const enquiryHref = whatsappUrl(
    wishlistEnquiryMessage(available.map((p) => ({ name: p.name, price: p.price, url: productUrl(p.slug, origin), id: p.id, photos: photoLinks(p.slug, 1, origin) }))),
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
      <div>
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-muted">
            <strong className="font-semibold text-ink">{items.length}</strong> {items.length === 1 ? "item" : "items"} in your cart
          </p>
          {confirmClear ? (
            <span className="flex items-center gap-2 text-sm">
              <span className="text-muted">Clear all?</span>
              <button
                type="button"
                onClick={() => {
                  clear();
                  setConfirmClear(false);
                  toast("Cart cleared");
                }}
                className="h-9 rounded-full bg-maroon-800 px-4 font-medium text-ivory"
              >
                Yes, clear
              </button>
              <button type="button" onClick={() => setConfirmClear(false)} className="h-9 rounded-full px-3 text-muted underline">
                Cancel
              </button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirmClear(true)} className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm text-maroon-700 hover:bg-cream-100">
              <Trash2 className="size-4" aria-hidden="true" /> Clear all
            </button>
          )}
        </div>

        <ul className="grid gap-3">
          {found.map(({ product: p }) => {
            const soldOut = p.availability === "out_of_stock";
            return (
              <li key={p.id} className="relative flex gap-3 rounded-2xl border border-cream-200 bg-white p-3 shadow-soft sm:gap-4">
                <Link href={`/product/${p.slug}`} className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-xl bg-cream-100 sm:w-28">
                  <ProductImage src={p.image} alt={p.name} fill sizes="112px" className={cn("object-cover", soldOut && "opacity-60 grayscale-[35%]")} />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col py-0.5 pr-8">
                  <p className="text-[0.65rem] font-medium uppercase tracking-[0.16em] text-gold-600">{p.categoryName}</p>
                  <Link href={`/product/${p.slug}`} className="mt-0.5 line-clamp-2 text-[0.92rem] leading-snug hover:text-maroon-700">
                    {p.name}
                  </Link>
                  <PriceTag price={p.price} originalPrice={p.originalPrice} className="mt-1.5" />
                  <p className={cn("mt-auto pt-2 text-xs font-medium", soldOut ? "text-muted" : p.availability === "limited" ? "text-gold-600" : "text-success")}>
                    {soldOut ? "Currently unavailable – not included in enquiry" : p.availability === "limited" ? "Only a few left" : "In stock"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    remove(p.id);
                    toast(`Removed “${p.name}”`);
                  }}
                  className="absolute right-2 top-2 grid size-9 place-items-center rounded-full text-muted transition hover:bg-cream-100 hover:text-maroon-700"
                  aria-label={`Remove ${p.name} from cart`}
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </li>
            );
          })}

          {missing.map(({ entry }) => (
            <li key={entry.id} className="flex items-center gap-3 rounded-2xl border border-dashed border-cream-300 bg-cream-50 p-4">
              <AlertCircle className="size-5 shrink-0 text-gold-600" aria-hidden="true" />
              <p className="flex-1 text-sm text-muted">
                A saved product <span className="font-mono text-xs">({entry.id})</span> is no longer in our catalogue.
              </p>
              <button type="button" onClick={() => remove(entry.id)} className="h-9 shrink-0 rounded-full border border-cream-300 px-4 text-sm text-maroon-800 hover:bg-white">
                Remove
              </button>
            </li>
          ))}
        </ul>
      </div>

      <aside className="rounded-3xl border border-cream-200 bg-cream-50 p-5 shadow-soft lg:sticky lg:top-28" aria-label="Cart summary">
        <h2 className="text-2xl font-semibold text-maroon-800">Enquiry summary</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Available items</dt>
            <dd>{available.length}</dd>
          </div>
          {unavailable.length > 0 && (
            <div className="flex justify-between">
              <dt className="text-muted">Unavailable (excluded)</dt>
              <dd>{unavailable.length}</dd>
            </div>
          )}
          <div className="flex justify-between border-t border-cream-200 pt-3 text-base">
            <dt className="font-medium">Total displayed price</dt>
            <dd className="font-semibold text-maroon-800">{formatPrice(total)}</dd>
          </div>
        </dl>
        {available.length > 0 ? (
          <a
            href={enquiryHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-6 text-[0.95rem] font-medium text-white shadow-soft transition hover:brightness-110 active:scale-[0.98]"
          >
            <WhatsAppIcon className="size-5" />
            Enquire about {available.length === 1 ? "this item" : `all ${available.length} items`}
            <span className="sr-only"> (opens WhatsApp)</span>
          </a>
        ) : (
          <p className="mt-5 rounded-2xl bg-cream-100 p-3 text-sm text-muted">None of the items in your cart are available right now. Add more products to send an enquiry.</p>
        )}
        <p className="mt-3 text-xs leading-relaxed text-muted">
          Opens WhatsApp with your cart, prices and product links ready – just press <strong>Send</strong>. Final price,
          availability and delivery are confirmed by our team. Wholesale rates available for bulk orders.
        </p>
        <Link href="/shop" className="mt-4 block text-center text-sm font-medium text-maroon-700 underline underline-offset-4">
          Continue shopping
        </Link>
      </aside>
    </div>
  );
}
