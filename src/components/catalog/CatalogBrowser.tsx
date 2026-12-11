"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { SearchX, Search, SlidersHorizontal, X } from "lucide-react";
import type { ProductSummary } from "@/types/catalog";
import { ProductGrid } from "@/components/product/ProductGrid";
import { cn } from "@/lib/format";
import { filterProducts, SORTS, type CatalogParams, type SortKey } from "@/lib/filters";
import { COLORS, FABRICS, OCCASIONS } from "@/lib/facets";
import { formatPrice } from "@/lib/format";
import { FilterPanel } from "./FilterPanel";

interface Props {
  products: ProductSummary[];
  /** URL path the filters are written to, e.g. "/shop" */
  basePath: string;
  categories?: { slug: string; name: string }[];
  showSearch?: boolean;
  autoFocusSearch?: boolean;
  /** hide the in-page search box once there is a query (the header box already shows it) */
  compactSearch?: boolean;
  emptyTitle?: string;
}

const DEFAULTS: CatalogParams = { q: "", category: "", sort: "featured", min: null, max: null, off: null, stock: false, fabric: [], color: [], occasion: [], pick: "" };
const PAGE_SIZE = 24;

function parse(sp: URLSearchParams | null): CatalogParams {
  if (!sp) return DEFAULTS;
  const sort = sp.get("sort") as SortKey;
  const num = (k: string) => {
    const n = Number(sp.get(k));
    return sp.get(k) && Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
  };
  const list = (k: string, allowed: { slug: string }[]) =>
    (sp.get(k) ?? "").split(",").filter((v) => allowed.some((a) => a.slug === v));
  return {
    q: (sp.get("q") ?? "").slice(0, 80),
    category: sp.get("category") ?? "",
    sort: SORTS.some((s) => s.key === sort) ? sort : "featured",
    min: num("min"),
    max: num("max"),
    off: (() => {
      const n = num("off");
      return n != null && n > 0 && n < 100 ? n : null;
    })(),
    stock: sp.get("stock") === "1",
    fabric: list("fabric", FABRICS),
    color: list("color", COLORS),
    occasion: list("occasion", OCCASIONS),
    pick: (sp.get("pick") ?? "").slice(0, 40),
  };
}

function serialize(p: CatalogParams): string {
  const sp = new URLSearchParams();
  if (p.q.trim()) sp.set("q", p.q.trim());
  if (p.category) sp.set("category", p.category);
  if (p.pick) sp.set("pick", p.pick);
  if (p.sort !== "featured") sp.set("sort", p.sort);
  if (p.min != null) sp.set("min", String(p.min));
  if (p.max != null) sp.set("max", String(p.max));
  if (p.off != null) sp.set("off", String(p.off));
  if (p.fabric.length) sp.set("fabric", p.fabric.join(","));
  if (p.color.length) sp.set("color", p.color.join(","));
  if (p.occasion.length) sp.set("occasion", p.occasion.join(","));
  if (p.stock) sp.set("stock", "1");
  return sp.toString();
}

export function CatalogBrowser(props: Props) {
  return (
    <Suspense fallback={<CatalogView {...props} params={DEFAULTS} onChange={() => {}} />}>
      <CatalogWithParams {...props} />
    </Suspense>
  );
}

function CatalogWithParams(props: Props) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const urlParams = useMemo(() => parse(searchParams), [searchParams]);
  // Optimistic local state: the UI reacts instantly and rapid successive
  // changes never read a stale URL; the URL is synced in the background.
  const [params, setParams] = useState(urlParams);
  const [syncedUrl, setSyncedUrl] = useState(urlParams);
  if (urlParams !== syncedUrl) {
    setSyncedUrl(urlParams);
    setParams(urlParams);
  }
  const onChange = (next: CatalogParams) => {
    setParams(next);
    const qs = serialize(next);
    startTransition(() => router.replace(qs ? `${props.basePath}?${qs}` : props.basePath, { scroll: false }));
  };
  return <CatalogView {...props} params={params} onChange={onChange} pending={isPending} />;
}

interface ViewProps extends Props {
  params: CatalogParams;
  onChange: (p: CatalogParams) => void;
  pending?: boolean;
}

function CatalogView({ products, categories, showSearch = true, autoFocusSearch, compactSearch, params, onChange, pending, emptyTitle }: ViewProps) {
  const [text, setText] = useState(params.q);
  const [syncedQ, setSyncedQ] = useState(params.q);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [limitKey, setLimitKey] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // keep the input in sync when the URL query changes from elsewhere (e.g. header search)
  if (params.q !== syncedQ) {
    setSyncedQ(params.q);
    setText(params.q);
  }

  // reset pagination when filters change
  const key = serialize({ ...params });
  if (key !== limitKey) {
    setLimitKey(key);
    setLimit(PAGE_SIZE);
  }

  // debounce typing → URL
  const latest = useRef({ params, onChange });
  useEffect(() => {
    latest.current = { params, onChange };
  });
  useEffect(() => {
    if (text === latest.current.params.q) return;
    const t = setTimeout(() => latest.current.onChange({ ...latest.current.params, q: text }), 280);
    return () => clearTimeout(t);
  }, [text]);

  useEffect(() => {
    if (autoFocusSearch && !params.q) inputRef.current?.focus();
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const results = useMemo(() => filterProducts(products, params), [products, params]);
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of products) m.set(p.category, (m.get(p.category) ?? 0) + 1);
    return m;
  }, [products]);

  const set = (patch: Partial<CatalogParams>) => onChange({ ...params, ...patch });
  const activeFilters = [
    params.q && { label: `“${params.q}”`, clear: () => { setText(""); set({ q: "" }); } },
    params.category && categories && {
      label: categories.find((c) => c.slug === params.category)?.name ?? params.category,
      clear: () => set({ category: "" }),
    },
    (params.min != null || params.max != null) && {
      label:
        params.min != null && params.max != null
          ? `${formatPrice(params.min)} – ${formatPrice(params.max)}`
          : params.min != null
            ? `From ${formatPrice(params.min)}`
            : `Up to ${formatPrice(params.max!)}`,
      clear: () => set({ min: null, max: null }),
    },
    params.off != null && { label: `${params.off}% off & more`, clear: () => set({ off: null }) },
    ...params.fabric.map((v) => ({ label: FABRICS.find((f) => f.slug === v)?.label ?? v, clear: () => set({ fabric: params.fabric.filter((x) => x !== v) }) })),
    ...params.color.map((v) => ({ label: COLORS.find((f) => f.slug === v)?.label ?? v, clear: () => set({ color: params.color.filter((x) => x !== v) }) })),
    ...params.occasion.map((v) => ({ label: OCCASIONS.find((f) => f.slug === v)?.label ?? v, clear: () => set({ occasion: params.occasion.filter((x) => x !== v) }) })),
    params.stock && { label: "In stock only", clear: () => set({ stock: false }) },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const visible = results.slice(0, limit);

  return (
    <div>
      {showSearch && (
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            set({ q: text });
            inputRef.current?.blur();
          }}
          // header search covers phones/tablets (md) and wide screens (xl); lg only has an icon
          className={cn("relative mb-4", compactSearch && params.q && "hidden lg:block xl:hidden")}
        >
          <label htmlFor="catalog-search" className="sr-only">
            Search products
          </label>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-maroon-700" aria-hidden="true" />
          <input
            ref={inputRef}
            id="catalog-search"
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search name, fabric, colour, ID…"
            autoComplete="off"
            enterKeyHint="search"
            className="ui-glass-input h-12 w-full rounded-full border border-cream-300 bg-white pl-12 pr-12 text-base text-ink placeholder:text-muted/70 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-300/60"
          />
          {text && (
            <button
              type="button"
              onClick={() => {
                setText("");
                set({ q: "" });
                inputRef.current?.focus();
              }}
              className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-cream-100"
              aria-label="Clear search"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </form>
      )}

      {categories && categories.length > 0 && (
        <div className="-mx-4 mb-3 sm:-mx-6 md:mx-0">
          <ul className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-1 sm:px-6 md:px-0" aria-label="Filter by category">
            <li>
              <Chip active={!params.category} onClick={() => set({ category: "" })}>
                All <span className="opacity-60">{products.length}</span>
              </Chip>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Chip active={params.category === c.slug} onClick={() => set({ category: params.category === c.slug ? "" : c.slug })}>
                  {c.name} <span className="opacity-60">{counts.get(c.slug) ?? 0}</span>
                </Chip>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div data-autohide className="ui-toolbar sticky top-16 z-30 -mx-4 mb-4 border-y border-cream-200 bg-ivory/95 px-4 py-2.5 backdrop-blur sm:-mx-6 sm:px-6 md:top-[4.75rem] md:mx-0 md:rounded-2xl md:border md:px-4">
        <div className="flex flex-wrap items-center gap-2">
          <p className="mr-auto flex items-center gap-2 text-sm text-muted" aria-live="polite">
            <SlidersHorizontal className="size-4 text-gold-600" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-ink">{results.length}</strong> {results.length === 1 ? "product" : "products"}
            </span>
            {pending && <span className="size-3 animate-spin rounded-full border-2 border-gold-400 border-t-transparent" aria-label="Updating" />}
          </p>
          <label className="ui-glass-input flex h-10 cursor-pointer items-center gap-2 rounded-full border border-cream-300 bg-white px-3 text-sm">
            <input
              type="checkbox"
              aria-label="Show in-stock products only"
              checked={params.stock}
              onChange={(e) => set({ stock: e.target.checked })}
              className="size-4 accent-maroon-700"
            />
            In stock
          </label>
          <FilterPanel products={products} params={params} resultCount={results.length} onChange={set} />
          <Select
            label="Sort"
            value={params.sort}
            onChange={(v) => set({ sort: v as SortKey })}
            options={SORTS.map((s) => ({ value: s.key, label: s.label }))}
          />
        </div>
      </div>

      {activeFilters.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {activeFilters.map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={f.clear}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-maroon-100 px-3 text-xs font-medium text-maroon-800 hover:bg-maroon-100/70"
            >
              {f.label}
              <X className="size-3.5" aria-hidden="true" />
              <span className="sr-only">Remove filter</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setText("");
              onChange({ ...DEFAULTS });
            }}
            className="h-8 px-2 text-xs font-medium text-maroon-700 underline underline-offset-2"
          >
            Clear all
          </button>
        </div>
      )}

      {visible.length > 0 ? (
        <div className={cn("transition-opacity", pending && "opacity-60")}>
          <ProductGrid products={visible} priorityCount={4} highlightId={params.pick} />
          {results.length > limit && (
            <div className="mt-10 flex flex-col items-center gap-2">
              <p className="text-xs text-muted">
                Showing {visible.length} of {results.length}
              </p>
              <button
                type="button"
                onClick={() => setLimit((l) => l + PAGE_SIZE)}
                className="h-12 rounded-full border border-maroon-700 px-8 text-sm font-medium text-maroon-800 transition hover:bg-maroon-800 hover:text-ivory"
              >
                Show more products
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-cream-300 bg-cream-50 px-6 py-14 text-center">
          <SearchX className="size-10 text-gold-500" strokeWidth={1.4} aria-hidden="true" />
          <h2 className="mt-4 text-2xl font-semibold text-maroon-800">{products.length ? "No matching products" : (emptyTitle ?? "New pieces coming soon")}</h2>
          <p className="mt-2 max-w-sm text-sm text-muted">
            {products.length
              ? "Try a different word, remove a filter, or ask us on WhatsApp – we may have it in store."
              : "We are adding fresh designs to this collection. Explore our other collections meanwhile."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {activeFilters.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setText("");
                  onChange({ ...DEFAULTS });
                }}
                className="h-11 rounded-full bg-maroon-800 px-6 text-sm font-medium text-ivory"
              >
                Clear filters
              </button>
            )}
            <Link href="/shop" className="inline-flex h-11 items-center rounded-full border border-maroon-700 px-6 text-sm font-medium text-maroon-800">
              Browse all products
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-sm transition",
        active ? "border-maroon-800 bg-maroon-800 text-ivory" : "border-cream-300 bg-white text-ink hover:border-maroon-700/50",
      )}
    >
      {children}
    </button>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="relative">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="ui-glass-input h-10 max-w-[11.5rem] appearance-none rounded-full border border-cream-300 bg-white pl-3.5 pr-8 text-sm text-ink focus:border-gold-500 focus:outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <svg className="pointer-events-none absolute right-3 top-1/2 size-3 -translate-y-1/2 text-muted" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </label>
  );
}
