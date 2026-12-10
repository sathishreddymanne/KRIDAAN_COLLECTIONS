"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, SlidersHorizontal, X } from "lucide-react";
import type { ProductSummary } from "@/types/catalog";
import type { CatalogParams } from "@/lib/filters";
import { COLORS, FABRICS, OCCASIONS } from "@/lib/facets";
import { cn, formatPrice } from "@/lib/format";

interface Props {
  products: ProductSummary[];
  params: CatalogParams;
  resultCount: number;
  onChange: (patch: Partial<CatalogParams>) => void;
}

/** "Filters" button + panel (bottom sheet on phones, side panel on desktop). */
export function FilterPanel({ products, params, resultCount, onChange }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  const count = (key: (p: ProductSummary) => string[] | string | null, slug: string) =>
    products.filter((p) => {
      const v = key(p);
      return Array.isArray(v) ? v.includes(slug) : v === slug;
    }).length;

  const fabrics = useMemo(() => FABRICS.map((o) => ({ ...o, n: count((p) => p.fabric, o.slug) })).filter((o) => o.n > 0), [products]); // eslint-disable-line react-hooks/exhaustive-deps
  const colors = useMemo(() => COLORS.map((o) => ({ ...o, n: count((p) => p.colors, o.slug) })).filter((o) => o.n > 0), [products]); // eslint-disable-line react-hooks/exhaustive-deps
  const occasions = useMemo(() => OCCASIONS.map((o) => ({ ...o, n: count((p) => p.occasions, o.slug) })).filter((o) => o.n > 0), [products]); // eslint-disable-line react-hooks/exhaustive-deps

  const bounds = useMemo(() => {
    if (!products.length) return { lo: 0, hi: 10000 };
    const prices = products.map((p) => p.price);
    return { lo: Math.floor(Math.min(...prices) / 100) * 100, hi: Math.ceil(Math.max(...prices) / 100) * 100 };
  }, [products]);

  const active =
    params.fabric.length +
    params.color.length +
    params.occasion.length +
    (params.min != null || params.max != null ? 1 : 0) +
    (params.off != null ? 1 : 0);

  const toggle = (key: "fabric" | "color" | "occasion", slug: string) =>
    onChange({ [key]: params[key].includes(slug) ? params[key].filter((v) => v !== slug) : [...params[key], slug] });

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className={cn(
          "ui-glass-input inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition",
          active ? "border-maroon-700 bg-maroon-100/60 text-maroon-800" : "border-cream-300 bg-white text-ink",
        )}
        aria-haspopup="dialog"
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        Filters
        {active > 0 && (
          <span className="grid min-w-5 place-items-center rounded-full bg-maroon-800 px-1 text-[0.7rem] leading-5 text-ivory">{active}</span>
        )}
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Filters"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="filter-sheet m-0 mt-auto max-h-[88dvh] w-full max-w-none overflow-hidden rounded-t-3xl bg-ivory p-0 text-ink shadow-lift backdrop:bg-maroon-950/50 md:my-auto md:ml-auto md:mr-0 md:h-dvh md:max-h-none md:w-[26rem] md:rounded-none md:rounded-l-3xl"
      >
        <div className="flex max-h-[88dvh] flex-col md:h-dvh md:max-h-none">
          <div className="flex items-center justify-between border-b border-cream-200 px-5 py-3.5">
            <h2 className="text-2xl font-semibold text-maroon-900">Filters</h2>
            <button type="button" onClick={close} aria-label="Close filters" className="grid size-10 place-items-center rounded-full text-muted hover:bg-cream-100">
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 space-y-7 overflow-y-auto px-5 py-5">
            <Section title="Price">
              <PriceRange
                lo={bounds.lo}
                hi={bounds.hi}
                min={params.min}
                max={params.max}
                onCommit={(min, max) => onChange({ min: min <= bounds.lo ? null : min, max: max >= bounds.hi ? null : max })}
              />
            </Section>

            <Section title="Discount">
              <div className="flex flex-wrap gap-2">
                {[10, 20, 30, 40, 50].map((d) => (
                  <Pill key={d} active={params.off === d} onClick={() => onChange({ off: params.off === d ? null : d })}>
                    {d}% off &amp; more
                  </Pill>
                ))}
              </div>
            </Section>

            {fabrics.length > 0 && (
              <Section title="Fabric">
                <div className="flex flex-wrap gap-2">
                  {fabrics.map((o) => (
                    <Pill key={o.slug} active={params.fabric.includes(o.slug)} onClick={() => toggle("fabric", o.slug)}>
                      {o.label} <span className="opacity-55">{o.n}</span>
                    </Pill>
                  ))}
                </div>
              </Section>
            )}

            {colors.length > 0 && (
              <Section title="Colour">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {colors.map((o) => {
                    const on = params.color.includes(o.slug);
                    return (
                      <button
                        key={o.slug}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggle("color", o.slug)}
                        className={cn(
                          "flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-sm transition",
                          on ? "border-maroon-700 bg-maroon-100/60" : "border-cream-300 bg-white hover:border-maroon-700/40",
                        )}
                      >
                        <span className="relative grid size-6 shrink-0 place-items-center rounded-full ring-1 ring-black/10" style={{ background: o.swatch }}>
                          {on && <Check className={cn("size-3.5", o.slug === "white" ? "text-ink" : "text-white")} strokeWidth={3} aria-hidden="true" />}
                        </span>
                        <span className="min-w-0 truncate">{o.label}</span>
                      </button>
                    );
                  })}
                </div>
              </Section>
            )}

            {occasions.length > 0 && (
              <Section title="Occasion">
                <div className="flex flex-wrap gap-2">
                  {occasions.map((o) => (
                    <Pill key={o.slug} active={params.occasion.includes(o.slug)} onClick={() => toggle("occasion", o.slug)}>
                      {o.label} <span className="opacity-55">{o.n}</span>
                    </Pill>
                  ))}
                </div>
              </Section>
            )}
          </div>

          <div className="flex gap-3 border-t border-cream-200 px-5 py-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))]">
            <button
              type="button"
              disabled={!active}
              onClick={() => onChange({ fabric: [], color: [], occasion: [], min: null, max: null, off: null })}
              className="h-12 flex-1 rounded-full border border-maroon-700 text-sm font-medium text-maroon-800 disabled:opacity-40"
            >
              Clear
            </button>
            <button type="button" onClick={close} className="h-12 flex-[2] rounded-full bg-maroon-800 text-sm font-semibold text-ivory">
              Show {resultCount} {resultCount === 1 ? "product" : "products"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-3 font-sans text-[0.8rem] font-semibold uppercase tracking-[0.18em] text-maroon-800">{title}</h3>
      {children}
    </section>
  );
}

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm transition",
        active ? "border-maroon-800 bg-maroon-800 text-ivory" : "border-cream-300 bg-white text-ink hover:border-maroon-700/50",
      )}
    >
      {children}
    </button>
  );
}

/** Two-handle price slider. Updates the results shortly after the handle stops moving. */
function PriceRange({
  lo,
  hi,
  min,
  max,
  onCommit,
}: {
  lo: number;
  hi: number;
  min: number | null;
  max: number | null;
  onCommit: (min: number, max: number) => void;
}) {
  const outer: [number, number] = [min ?? lo, max ?? hi];
  const [value, setValue] = useState(outer);
  const [synced, setSynced] = useState(outer);
  if (outer[0] !== synced[0] || outer[1] !== synced[1]) {
    setSynced(outer);
    setValue(outer);
  }

  const commit = useRef(onCommit);
  useEffect(() => {
    commit.current = onCommit;
  });
  useEffect(() => {
    if (value[0] === synced[0] && value[1] === synced[1]) return;
    const t = setTimeout(() => commit.current(value[0], value[1]), 250);
    return () => clearTimeout(t);
  }, [value, synced]);

  const step = hi - lo > 5000 ? 100 : 50;
  const pct = (v: number) => ((v - lo) / (hi - lo || 1)) * 100;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between text-sm">
        <span className="rounded-full bg-cream-100 px-3 py-1 font-semibold text-maroon-800">{formatPrice(value[0])}</span>
        <span className="text-muted">to</span>
        <span className="rounded-full bg-cream-100 px-3 py-1 font-semibold text-maroon-800">
          {formatPrice(value[1])}
          {value[1] >= hi ? "+" : ""}
        </span>
      </div>
      <div className="range-dual relative h-8">
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-cream-200" />
        <div
          className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-maroon-700"
          style={{ left: `${pct(value[0])}%`, right: `${100 - pct(value[1])}%` }}
        />
        <input
          type="range"
          min={lo}
          max={hi}
          step={step}
          value={value[0]}
          aria-label="Minimum price"
          onChange={(e) => setValue([Math.min(Number(e.target.value), value[1] - step), value[1]])}
        />
        <input
          type="range"
          min={lo}
          max={hi}
          step={step}
          value={value[1]}
          aria-label="Maximum price"
          onChange={(e) => setValue([value[0], Math.max(Number(e.target.value), value[0] + step)])}
        />
      </div>
      <div className="mt-1 flex justify-between text-xs text-muted">
        <span>{formatPrice(lo)}</span>
        <span>{formatPrice(hi)}</span>
      </div>
    </div>
  );
}
