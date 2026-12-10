"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/wishlist";

export function WishlistCountBadge({ className = "" }: { className?: string }) {
  const { count } = useWishlist();
  if (!count) return null;
  return (
    <span
      className={`absolute grid min-w-[1.15rem] place-items-center rounded-full bg-gold-400 px-1 text-[0.65rem] font-semibold leading-[1.15rem] text-maroon-950 ring-2 ring-maroon-800 ${className}`}
      aria-hidden="true"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

export function WishlistLink() {
  const { count } = useWishlist();
  return (
    <Link
      href="/wishlist"
      className="relative flex min-w-11 flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1 text-gold-300 transition hover:bg-white/10 max-md:size-11"
      aria-label={count ? `Wishlist, ${count} item${count === 1 ? "" : "s"}` : "Wishlist"}
      title="Your wishlist"
    >
      <span className="relative">
        <Heart className="size-[22px]" strokeWidth={1.7} aria-hidden="true" />
        <WishlistCountBadge className="-right-2.5 -top-1.5" />
      </span>
      <span className="hidden text-[0.66rem] font-medium leading-none text-ivory/90 md:block">Wishlist</span>
    </Link>
  );
}
