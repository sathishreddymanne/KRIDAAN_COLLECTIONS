import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { WishlistView } from "@/components/wishlist/WishlistView";
import { getAllProducts, summaries } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "My Wishlist",
  description: "Your saved KRIDAAN Collections favourites. Send them to us on WhatsApp in one tap.",
  robots: { index: false, follow: true },
};

export default function WishlistPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Wishlist" }]}
        eyebrow="Saved on this device"
        title="My Wishlist"
        description="Your favourites are saved in this browser – no login needed. Send the whole list to us on WhatsApp."
      />
      <div className="container-page py-6 md:py-10">
        <WishlistView products={summaries(getAllProducts())} />
      </div>
    </>
  );
}
