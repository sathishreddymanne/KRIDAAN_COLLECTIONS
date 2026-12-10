"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Heart, Home, LayoutGrid, Search } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { WishlistCountBadge } from "./WishlistLink";
import { generalEnquiryMessage, whatsappUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/format";

const items = [
  { label: "Home", href: "/", icon: Home, match: (p: string) => p === "/" },
  { label: "Shop", href: "/shop", icon: LayoutGrid, match: (p: string) => /^\/(shop|category|collections|product)/.test(p) },
  { label: "Search", href: "/search", icon: Search, match: (p: string) => p.startsWith("/search") },
  { label: "Wishlist", href: "/wishlist", icon: Heart, match: (p: string) => p.startsWith("/wishlist") },
];

function Bar({ pathname }: { pathname: string | null }) {
  return (
    <nav
      aria-label="Quick navigation"
      className="ui-bottomnav fixed inset-x-0 bottom-0 z-40 border-t border-cream-200 bg-ivory/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-16px_rgb(58_9_20/0.35)] backdrop-blur md:hidden"
    >
      <ul className="ui-bottomnav-list grid h-[4.25rem] grid-cols-5">
        {items.map(({ label, href, icon: Icon, match }) => {
          const active = pathname ? match(pathname) : false;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "ui-bottomnav-item relative flex h-full flex-col items-center justify-center gap-1 text-[0.68rem] font-medium transition",
                  active ? "text-maroon-700" : "text-muted",
                )}
              >
                {active && <span className="ui-bottomnav-indicator absolute top-0 h-0.5 w-8 rounded-full bg-gold-500" aria-hidden="true" />}
                <span className="relative">
                  <Icon className="size-[22px]" strokeWidth={active ? 2 : 1.6} aria-hidden="true" />
                  {label === "Wishlist" && <WishlistCountBadge className="-right-2.5 -top-1.5" />}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
        <li>
          <a
            href={whatsappUrl(generalEnquiryMessage())}
            target="_blank"
            rel="noopener noreferrer"
            className="ui-bottomnav-item relative flex h-full flex-col items-center justify-center gap-1 text-[0.68rem] font-medium text-whatsapp"
          >
            <WhatsAppIcon className="size-[22px]" />
            WhatsApp
          </a>
        </li>
      </ul>
    </nav>
  );
}

function ActiveBar() {
  const pathname = usePathname();
  return <Bar pathname={pathname} />;
}

/** Sticky mobile bottom navigation (hidden from md up). */
export function BottomNav() {
  return (
    <Suspense fallback={<Bar pathname={null} />}>
      <ActiveBar />
    </Suspense>
  );
}
