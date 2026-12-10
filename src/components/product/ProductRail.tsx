import type { ProductSummary } from "@/types/catalog";
import { ProductCard } from "./ProductCard";

/** Swipeable row on mobile, 4-column grid from md upwards. */
export function ProductRail({ products, label }: { products: ProductSummary[]; label: string }) {
  return (
    <div className="-mx-4 sm:-mx-6 md:mx-0">
      <ul
        aria-label={label}
        className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-2 sm:scroll-px-6 sm:gap-4 sm:px-6 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0"
      >
        {products.map((p) => (
          <li key={p.id} className="flex w-[44vw] max-w-[15rem] shrink-0 snap-start sm:w-[30vw] md:w-auto md:max-w-none">
            <ProductCard product={p} className="w-full" sizes="(min-width: 1280px) 300px, (min-width: 768px) 24vw, (min-width: 640px) 30vw, 44vw" />
          </li>
        ))}
      </ul>
    </div>
  );
}
