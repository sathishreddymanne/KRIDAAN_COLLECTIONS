"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/wishlist";
import { cn } from "@/lib/format";

interface Props {
  productId: string;
  productName: string;
  variant?: "icon" | "full";
  className?: string;
}

export function WishlistButton({ productId, productName, variant = "icon", className }: Props) {
  const { has, toggle } = useWishlist();
  const active = has(productId);
  const label = active ? `Remove ${productName} from wishlist` : `Add ${productName} to wishlist`;

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={() => toggle(productId, productName)}
        aria-pressed={active}
        className={cn(
          "inline-flex h-12 items-center justify-center gap-2 rounded-full border px-6 text-[0.95rem] font-medium transition active:scale-[0.98]",
          active ? "border-maroon-700 bg-maroon-100 text-maroon-800" : "border-maroon-700/40 bg-white text-maroon-800 hover:border-maroon-700",
          className,
        )}
      >
        <Heart className={cn("size-5 transition", active && "fill-maroon-700 text-maroon-700")} aria-hidden="true" />
        {active ? "In Wishlist" : "Add to Wishlist"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(productId, productName);
      }}
      aria-pressed={active}
      aria-label={label}
      title={active ? "Remove from wishlist" : "Add to wishlist"}
      className={cn(
        "ui-glass-btn grid size-10 place-items-center rounded-full bg-ivory/90 text-maroon-800 shadow-soft backdrop-blur transition hover:scale-105 active:scale-95",
        className,
      )}
    >
      <Heart className={cn("size-[19px] transition", active && "scale-110 fill-maroon-700 text-maroon-700")} strokeWidth={1.8} aria-hidden="true" />
    </button>
  );
}
