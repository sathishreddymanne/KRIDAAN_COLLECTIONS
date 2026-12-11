"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useIsClient } from "@/lib/wishlist";
import { ChevronRight, Info, ShoppingCart, Menu, MessageCircle, Search, Sparkles, X } from "lucide-react";
import { Logo } from "./Logo";
import { OPEN_SEARCH_EVENT } from "./MobileSearch";

interface Props {
  categories: { slug: string; name: string; child?: boolean }[];
}

const quickLinks = [
  { label: "New Arrivals", href: "/collections/new-arrivals", icon: Sparkles },
  { label: "Trending Now", href: "/collections/trending", icon: Sparkles },
  { label: "Best Sellers", href: "/collections/best-sellers", icon: Sparkles },
  { label: "Under ₹1,999", href: "/collections/affordable", icon: Sparkles },
];

export function MobileMenu({ categories }: Props) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);
  const isClient = useIsClient();

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    panelRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid size-11 place-items-center rounded-full text-gold-300 transition hover:bg-white/10"
        aria-label="Open menu"
        title="Menu"
        aria-expanded={open}
        aria-controls="mobile-menu"
      >
        <Menu className="size-6" strokeWidth={1.7} aria-hidden="true" />
      </button>

      {isClient &&
        createPortal(
      <div
        className={`fixed inset-0 z-50 transition ${open ? "visible" : "invisible"}`}
        aria-hidden={!open}
      >
        <div
          className={`absolute inset-0 bg-maroon-950/50 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
          onClick={close}
        />
        <div
          id="mobile-menu"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`ui-drawer absolute inset-y-0 left-0 flex w-[min(22rem,88vw)] flex-col bg-ivory shadow-lift transition-transform duration-300 ease-out ${open ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="bg-velvet flex items-center justify-between border-b border-gold-500/40 px-4 py-3">
            <Logo />
            <button
              type="button"
              onClick={close}
              className="grid size-11 place-items-center rounded-full text-gold-300 hover:bg-white/10"
              aria-label="Close menu"
            >
              <X className="size-6" strokeWidth={1.7} aria-hidden="true" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-4 py-4" aria-label="Mobile">
            <button
              type="button"
              onClick={() => {
                close();
                window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));
              }}
              className="ui-glass-input mb-4 flex h-12 w-full items-center gap-3 rounded-full border border-cream-300 bg-white px-4 text-left text-muted"
            >
              <Search className="size-5 text-maroon-700" aria-hidden="true" /> Search products
            </button>

            <p className="mb-2 px-1 text-xs font-medium uppercase tracking-[0.2em] text-gold-600">Shop by category</p>
            <ul className="ui-glass mb-5 divide-y divide-cream-200 rounded-2xl border border-cream-200 bg-cream-50">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/category/${c.slug}`}
                    onClick={close}
                    className={c.child ? "flex min-h-12 items-center justify-between py-3 pl-8 pr-4 text-[0.95rem]" : "flex min-h-12 items-center justify-between px-4 py-3 font-serif text-lg font-semibold text-maroon-800"}
                  >
                    {c.name} <ChevronRight className="size-4 text-gold-500" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>

            <p className="mb-2 px-1 text-xs font-medium uppercase tracking-[0.2em] text-gold-600">Collections</p>
            <div className="mb-5 grid grid-cols-2 gap-2">
              {quickLinks.map((l) => (
                <Link key={l.href} href={l.href} onClick={close} className="rounded-xl bg-cream-100 px-3 py-3 text-sm font-medium text-maroon-800">
                  {l.label}
                </Link>
              ))}
            </div>

            <ul className="space-y-1">
              <li>
                <Link href="/cart" onClick={close} className="flex min-h-12 items-center gap-3 rounded-xl px-2 hover:bg-cream-100">
                  <ShoppingCart className="size-5 text-maroon-700" aria-hidden="true" /> My Cart
                </Link>
              </li>
              <li>
                <Link href="/about" onClick={close} className="flex min-h-12 items-center gap-3 rounded-xl px-2 hover:bg-cream-100">
                  <Info className="size-5 text-maroon-700" aria-hidden="true" /> About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" onClick={close} className="flex min-h-12 items-center gap-3 rounded-xl px-2 hover:bg-cream-100">
                  <MessageCircle className="size-5 text-maroon-700" aria-hidden="true" /> Contact &amp; WhatsApp
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>,
          document.body,
        )}
    </>
  );
}
