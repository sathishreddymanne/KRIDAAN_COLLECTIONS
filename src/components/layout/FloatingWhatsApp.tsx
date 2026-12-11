"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { generalEnquiryMessage, whatsappUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/format";

function Fab({ pathname }: { pathname: string | null }) {
  // On phones the product page already has a sticky "Enquire" bar at the bottom.
  // product page and cart already have their own WhatsApp buttons on phones
  const onProduct = (pathname?.startsWith("/product/") || pathname?.startsWith("/cart")) ?? false;
  return (
    <a
      href={whatsappUrl(generalEnquiryMessage())}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Order or ask on WhatsApp (opens WhatsApp)"
      title="Order on WhatsApp"
      className={cn(
        "group fixed right-4 z-40 flex items-center gap-2 rounded-full bg-whatsapp p-3.5 text-white shadow-[0_10px_28px_-8px_rgb(18_140_76/0.7)] transition hover:brightness-110 active:scale-95",
        "bottom-[calc(5.6rem+env(safe-area-inset-bottom))] md:bottom-6 md:right-6 md:px-5",
        onProduct && "max-md:hidden",
      )}
    >
      <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-whatsapp/40 [animation-duration:2.4s]" aria-hidden="true" />
      <WhatsAppIcon className="size-7 md:size-6" />
      <span className="hidden font-semibold md:inline">Order on WhatsApp</span>
    </a>
  );
}

function WithPath() {
  return <Fab pathname={usePathname()} />;
}

/** Always-visible WhatsApp button – WhatsApp is the way to order. */
export function FloatingWhatsApp() {
  return (
    <Suspense fallback={<Fab pathname={null} />}>
      <WithPath />
    </Suspense>
  );
}
