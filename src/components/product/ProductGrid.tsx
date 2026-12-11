import type { ProductSummary } from "@/types/catalog";
import { ProductCard } from "./ProductCard";
import { cn } from "@/lib/format";

/** highlightId: the product the shopper picked in search, shown with a gold outline */
export function ProductGrid({ products, priorityCount = 0, highlightId }: { products: ProductSummary[]; priorityCount?: number; highlightId?: string }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
      {products.map((p, i) => (
        <li key={p.id} className={cn("flex", highlightId === p.id && "rounded-[1.6rem] ring-2 ring-gold-500 ring-offset-2 ring-offset-ivory")}>
          <ProductCard product={p} priority={i < priorityCount} className="w-full" />
        </li>
      ))}
    </ul>
  );
}
