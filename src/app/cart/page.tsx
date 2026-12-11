import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { WishlistView } from "@/components/wishlist/WishlistView";
import { getAllProducts, summaries } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "My Cart",
  description: "Products in your KRIDAAN Collections cart. Send them to us on WhatsApp in one tap.",
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Cart" }]}
        eyebrow="Saved on this device"
        title="My Cart"
        description="Your cart is saved in this browser – no login needed. Send the whole cart to us on WhatsApp to order."
      />
      <div className="container-page py-6 md:py-10">
        <WishlistView products={summaries(getAllProducts())} />
      </div>
    </>
  );
}
