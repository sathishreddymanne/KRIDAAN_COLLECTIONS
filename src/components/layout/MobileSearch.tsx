"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { useIsClient } from "@/lib/wishlist";
import {
  ArrowLeft,
  ArrowUpLeft,
  Clock,
  LayoutGrid,
  Search,
  TrendingUp,
  X,
} from "lucide-react";
import { ProductImage } from "@/components/product/ProductImage";
import { POPULAR_SEARCHES, rankBySearch } from "@/lib/filters";
import { cn, formatPrice } from "@/lib/format";

export interface SuggestProduct {
  id: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  category: string;
  categoryName: string;
  searchText: string;
}
export interface SuggestCategory {
  id: string;
  name: string;
  searchText: string;
}

/** Fired by other parts of the page (e.g. the side menu) to open the search screen. */
export const OPEN_SEARCH_EVENT = "kridaan:open-search";

const RECENT_KEY = "kridaan:recent-searches";
const readRecent = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(v)
      ? v.filter((x): x is string => typeof x === "string").slice(0, 6)
      : [];
  } catch {
    return [];
  }
};
const saveRecent = (list: string[]) => {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 6)));
  } catch {
    /* storage blocked */
  }
};

/** The pill in the phone header; shows the current search on the results page. */
function TriggerLabel() {
  const pathname = usePathname();
  const q = useSearchParams()?.get("q");
  return pathname === "/search" && q ? (
    <span className="truncate text-ink">{q}</span>
  ) : (
    <span className="truncate">Search…</span>
  );
}

/**
 * Phone search, like big shopping apps: tapping the header box opens a full-screen
 * search with recent / popular searches and live suggestions. Pressing search opens
 * the results page.
 */
export function MobileSearch({
  products,
  categories,
  className,
}: {
  products: SuggestProduct[];
  categories: SuggestCategory[];
  className?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const openRef = useRef(false);
  const isClient = useIsClient();

  // Must run inside the tap itself so phones show the keyboard.
  const openSearch = useCallback(() => {
    if (openRef.current) return;
    const sp = new URLSearchParams(window.location.search);
    setText(window.location.pathname === "/search" ? (sp.get("q") ?? "") : "");
    setRecent(readRecent());
    inputRef.current?.focus();
    openRef.current = true;
    setOpen(true);
    // a history entry, so the phone's back button closes the search
    window.history.pushState(window.history.state, "", window.location.href);
  }, []);

  const hide = useCallback(() => {
    openRef.current = false;
    setOpen(false);
    inputRef.current?.blur();
  }, []);

  useEffect(() => {
    const onPop = () => openRef.current && hide();
    window.addEventListener("popstate", onPop);
    window.addEventListener(OPEN_SEARCH_EVENT, openSearch);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener(OPEN_SEARCH_EVENT, openSearch);
    };
  }, [hide, openSearch]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  /** close via the back arrow / Escape: undo our history entry */
  const close = () => {
    if (openRef.current) window.history.back();
  };

  /** leave the search screen for a page, replacing our history entry */
  const go = (href: string, remember?: string) => {
    const term = remember?.trim();
    if (term) {
      const next = [
        term,
        ...readRecent().filter((r) => r.toLowerCase() !== term.toLowerCase()),
      ];
      saveRecent(next);
    }
    hide();
    router.replace(href);
  };

  const search = (q: string) => {
    const term = q.trim();
    if (!term) return;
    go(`/search?q=${encodeURIComponent(term)}`, term);
  };

  const q = text.trim();
  const productHits = useMemo(
    () => (q ? rankBySearch(products, q).slice(0, 8) : []),
    [products, q],
  );
  const categoryHits = useMemo(
    () => (q ? rankBySearch(categories, q).slice(0, 3) : []),
    [categories, q],
  );

  return (
    <>
      <button
        type="button"
        onClick={openSearch}
        aria-label="Search products"
        className={cn(
          "flex h-10 min-w-0 items-center gap-2 rounded-full border border-gold-300 bg-white pl-3 pr-3 text-left text-sm text-maroon-800/60 shadow-[0_2px_10px_-2px_rgb(0_0_0/0.35)] ring-1 ring-gold-400/50",
          className,
        )}
      >
        <Search
          className="size-[18px] shrink-0 text-maroon-700"
          aria-hidden="true"
        />
        <Suspense fallback={<span className="truncate">Search…</span>}>
          <TriggerLabel />
        </Suspense>
      </button>

      {/* on <body>, so it sits above the bottom bar and floating buttons */}
      {isClient &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search products"
            aria-hidden={!open}
            className={cn(
              "fixed inset-0 z-[70] flex flex-col bg-ivory transition-opacity duration-150",
              open ? "opacity-100" : "pointer-events-none opacity-0",
            )}
            onKeyDown={(e) => e.key === "Escape" && close()}
          >
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                search(text);
              }}
              className="flex items-center gap-1 border-b border-cream-200 bg-white px-2 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))] shadow-[0_4px_14px_-10px_rgb(58_9_20/0.4)]"
            >
              <button
                type="button"
                onClick={close}
                tabIndex={open ? 0 : -1}
                aria-label="Close search"
                className="grid size-11 shrink-0 place-items-center rounded-full text-maroon-800 active:bg-cream-100"
              >
                <ArrowLeft className="size-[22px]" aria-hidden="true" />
              </button>
              <div className="relative min-w-0 flex-1">
                <label htmlFor="mobile-search-input" className="sr-only">
                  Search products
                </label>
                <input
                  ref={inputRef}
                  id="mobile-search-input"
                  type="search"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  tabIndex={open ? 0 : -1}
                  placeholder="Search sarees, kurtis, kids wear…"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="search"
                  className="h-11 w-full rounded-full border border-gold-300 bg-cream-50 pl-4 pr-10 text-base text-ink placeholder:text-muted/70 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-300/60 [&::-webkit-search-cancel-button]:hidden"
                />
                {text && (
                  <button
                    type="button"
                    onClick={() => {
                      setText("");
                      inputRef.current?.focus();
                    }}
                    aria-label="Clear search text"
                    className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted active:bg-cream-100"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                tabIndex={open ? 0 : -1}
                aria-label="Search"
                className="grid size-11 shrink-0 place-items-center rounded-full bg-maroon-800 text-ivory active:brightness-110"
              >
                <Search className="size-5" aria-hidden="true" />
              </button>
            </form>

            <div className="flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">
              {open && !q && (
                <div className="px-4 py-4">
                  {recent.length > 0 && (
                    <section aria-label="Recent searches" className="mb-5">
                      <div className="mb-1 flex items-center justify-between">
                        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">
                          Recent searches
                        </h2>
                        <button
                          type="button"
                          onClick={() => {
                            saveRecent([]);
                            setRecent([]);
                          }}
                          className="h-8 px-2 text-xs text-muted underline"
                        >
                          Clear
                        </button>
                      </div>
                      <ul>
                        {recent.map((r) => (
                          <li key={r}>
                            <button
                              type="button"
                              onClick={() => search(r)}
                              className="flex min-h-12 w-full items-center gap-3 border-b border-cream-200/70 text-left text-[0.95rem] text-ink"
                            >
                              <Clock
                                className="size-[18px] shrink-0 text-muted"
                                aria-hidden="true"
                              />
                              <span className="flex-1 truncate">{r}</span>
                              <ArrowUpLeft
                                className="size-[18px] text-muted"
                                aria-hidden="true"
                              />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                  <section aria-label="Popular searches">
                    <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">
                      Popular searches
                    </h2>
                    <ul className="flex flex-wrap gap-2">
                      {POPULAR_SEARCHES.map((p) => (
                        <li key={p}>
                          <button
                            type="button"
                            onClick={() => search(p)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-cream-300 bg-white px-3.5 text-sm text-maroon-800"
                          >
                            <TrendingUp
                              className="size-3.5 text-gold-600"
                              aria-hidden="true"
                            />
                            {p}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              )}

              {open && q && (
                <ul aria-label="Suggestions">
                  <li>
                    <button
                      type="button"
                      onClick={() => search(text)}
                      className="flex min-h-12 w-full items-center gap-3 border-b border-cream-200 px-4 text-left text-[0.95rem]"
                    >
                      <Search
                        className="size-[18px] shrink-0 text-maroon-700"
                        aria-hidden="true"
                      />
                      <span className="flex-1 truncate">
                        Search for{" "}
                        <strong className="font-semibold text-maroon-800">
                          “{q}”
                        </strong>
                      </span>
                    </button>
                  </li>
                  {categoryHits.map((c) => (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => go(`/category/${c.id}`, q)}
                        className="flex min-h-12 w-full items-center gap-3 border-b border-cream-200/70 px-4 text-left"
                      >
                        <LayoutGrid
                          className="size-[18px] shrink-0 text-gold-600"
                          aria-hidden="true"
                        />
                        <span className="flex-1 truncate text-[0.95rem] text-ink">
                          {c.name}
                        </span>
                        <span className="text-xs text-muted">Category</span>
                      </button>
                    </li>
                  ))}
                  {productHits.map((p) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => go(`/category/${p.category}?pick=${encodeURIComponent(p.id)}`, q)}
                        className="flex w-full items-center gap-3 border-b border-cream-200/70 px-4 py-2 text-left"
                      >
                        <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-cream-100">
                          <ProductImage
                            src={p.image}
                            alt=""
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[0.92rem] text-ink">
                            {p.name}
                          </span>
                          <span className="block truncate text-xs text-muted">
                            <span className="font-semibold text-maroon-800">
                              {formatPrice(p.price)}
                            </span>{" "}
                            · {p.categoryName}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                  {!productHits.length && !categoryHits.length && (
                    <li className="px-4 py-6 text-center text-sm text-muted">
                      No close matches. Press search to look anyway, or{" "}
                      <button
                        type="button"
                        onClick={() => go("/shop")}
                        className="font-medium text-maroon-700 underline"
                      >
                        browse all products
                      </button>
                      .
                    </li>
                  )}
                </ul>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
