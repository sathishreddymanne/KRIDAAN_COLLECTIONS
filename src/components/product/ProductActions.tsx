"use client";

import { useEffect, useState } from "react";
import { Share2 } from "lucide-react";
import { SITE_URL } from "@/config/site";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { photoLinks, productEnquiryMessage, productUrl, whatsappUrl } from "@/lib/whatsapp";
import { useIsClient } from "@/lib/wishlist";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/format";
import { WishlistButton } from "./WishlistButton";

interface ProductRef {
  id: string;
  slug: string;
  name: string;
  price: number;
  availability: string;
  /** how many photos the product has (all are linked in the WhatsApp message) */
  imageCount?: number;
}

function useOrigin() {
  const isClient = useIsClient();
  return isClient ? window.location.origin : SITE_URL;
}

function useProductLink(slug: string) {
  return productUrl(slug, useOrigin());
}

export function WhatsAppEnquiryButton({
  product,
  className,
  compact,
  size = "md",
}: {
  product: ProductRef;
  className?: string;
  compact?: boolean;
  /** "card" = small button under a product card; "sm" = beside the stock label on the product page */
  size?: "md" | "sm" | "card";
}) {
  const origin = useOrigin();
  const url = productUrl(product.slug, origin);
  const photos = photoLinks(product.slug, product.imageCount ?? 1, origin);
  const href = whatsappUrl(productEnquiryMessage({ name: product.name, price: product.price, url, id: product.id, photos }));
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-whatsapp font-medium text-white shadow-soft transition hover:brightness-110 active:scale-[0.98]",
        size === "card"
          ? "h-9 gap-1 whitespace-nowrap px-1.5 text-[0.7rem] tracking-tight sm:text-[0.74rem] md:h-10 md:gap-1.5 md:text-[0.8rem]"
          : size === "sm"
            ? "h-11 gap-2 whitespace-nowrap px-4 text-[0.9rem]"
            : "h-12 gap-2 px-6 text-[0.95rem]",
        className,
      )}
    >
      <WhatsAppIcon className={size === "card" ? "size-3.5 shrink-0 md:size-4" : "size-5"} />
      {compact ? "Enquire" : product.availability === "out_of_stock" ? "Ask about restock" : "Enquire on WhatsApp"}
      <span className="sr-only"> (opens WhatsApp)</span>
    </a>
  );
}

export function ShareButton({ product, className, iconOnly }: { product: ProductRef; className?: string; iconOnly?: boolean }) {
  const url = useProductLink(product.slug);
  const share = async () => {
    const data = { title: product.name, text: `${product.name} – KRIDAAN Collections`, url };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast("Product link copied");
    } catch {
      window.prompt("Copy this product link:", url);
    }
  };
  return (
    <button
      type="button"
      onClick={share}
      aria-label={`Share ${product.name}`}
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cream-300 bg-white text-[0.95rem] font-medium text-ink transition hover:border-maroon-700/50 active:scale-[0.98]",
        iconOnly ? "w-12" : "px-5",
        className,
      )}
    >
      <Share2 className="size-[18px]" aria-hidden="true" />
      {!iconOnly && "Share"}
    </button>
  );
}

/** Add to cart + share (the WhatsApp button sits beside the stock label, higher up). */
export function ProductActions({ product }: { product: ProductRef }) {
  return (
    <div className="flex gap-3">
      <WishlistButton productId={product.id} productName={product.name} variant="full" className="flex-1" />
      <ShareButton product={product} />
    </div>
  );
}

/** True once the top of the element with this id has scrolled up to the middle of the screen (or above). */
function useReachedMiddle(id: string) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const el = document.getElementById(id);
    if (!el) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      setPast(el.getBoundingClientRect().top <= window.innerHeight / 2);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [id]);
  return past;
}

/**
 * Sticky enquiry bar for phones, shown above the bottom navigation.
 * Hidden when the product opens; it slides in as soon as the shopper scrolls
 * the main WhatsApp button up to the middle of the screen.
 */
export function ProductStickyBar({ product, priceLabel, revealAfterId }: { product: ProductRef; priceLabel: string; revealAfterId: string }) {
  const visible = useReachedMiddle(revealAfterId);
  return (
    <div
      aria-hidden={!visible}
      inert={!visible}
      className={cn(
        "ui-stickybar fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 border-t border-cream-200 bg-ivory/95 px-4 py-2.5 backdrop-blur transition-[opacity,transform] duration-300 ease-out md:hidden",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted">{product.name}</p>
          <p className="font-semibold text-maroon-800">{priceLabel}</p>
        </div>
        <WishlistButton productId={product.id} productName={product.name} className="size-11 border border-cream-300 shadow-none" />
        <WhatsAppEnquiryButton product={product} compact className="h-11 px-5" />
      </div>
    </div>
  );
}
