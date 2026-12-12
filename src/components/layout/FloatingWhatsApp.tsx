"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { generalEnquiryMessage, whatsappUrl } from "@/lib/whatsapp";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/format";

const base =
  "group relative flex items-center gap-2 rounded-full p-3.5 text-white transition hover:brightness-110 active:scale-95 md:px-5";

function Fab({ pathname }: { pathname: string | null }) {
  const mode = siteConfig.floatingButton;
  const call = (mode === "call" || mode === "both") && siteConfig.callHref;
  const chat = mode === "whatsapp" || mode === "both";
  if (!call && !chat) return null;
  // product page and cart already have their own buttons at the bottom on phones
  const onProduct = (pathname?.startsWith("/product/") || pathname?.startsWith("/cart")) ?? false;
  return (
    <div
      className={cn(
        "fixed right-4 z-40 flex flex-col items-end gap-3",
        "bottom-[calc(5.6rem+env(safe-area-inset-bottom))] md:bottom-6 md:right-6",
        onProduct && "max-md:hidden",
      )}
    >
      {chat && (
        <a
          href={whatsappUrl(generalEnquiryMessage())}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Order or ask on WhatsApp (opens WhatsApp)"
          title="Order on WhatsApp"
          className={cn(base, "bg-whatsapp shadow-[0_10px_28px_-8px_rgb(18_140_76/0.7)]")}
        >
          <WhatsAppIcon className="size-7 md:size-6" />
          <span className="hidden font-semibold md:inline">Order on WhatsApp</span>
        </a>
      )}
      {call && (
        <a
          href={siteConfig.callHref}
          aria-label="Call the shop"
          title="Call us"
          className={cn(base, "bg-maroon-700 shadow-[0_10px_28px_-8px_rgb(94_10_25/0.75)] ring-2 ring-gold-300/70")}
        >
          <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-maroon-600/40 [animation-duration:2.4s]" aria-hidden="true" />
          <Phone className="size-6 md:size-5" aria-hidden="true" />
          <span className="hidden font-semibold md:inline">Call us</span>
        </a>
      )}
    </div>
  );
}

function WithPath() {
  return <Fab pathname={usePathname()} />;
}

/** Round button in the bottom corner: Call, WhatsApp, both or none – chosen in the admin (Contact & social). */
export function FloatingWhatsApp() {
  return (
    <Suspense fallback={<Fab pathname={null} />}>
      <WithPath />
    </Suspense>
  );
}
