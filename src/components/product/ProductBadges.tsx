import { discountPercent, cn } from "@/lib/format";
import type { ProductSummary } from "@/types/catalog";

type BadgeSource = Pick<ProductSummary, "isNewArrival" | "price" | "originalPrice" | "availability">;

/**
 * Card badges that help a shopper decide: stock urgency, newness and the discount.
 * (Collection labels like "Trending" are left out – the section title already says that.)
 */
export function ProductBadges({ product, className }: { product: BadgeSource; className?: string }) {
  const off = discountPercent(product.price, product.originalPrice);
  const badges: { label: string; tone: string }[] = [];
  if (product.availability === "limited") badges.push({ label: "Only a few left", tone: "bg-maroon-800 text-ivory" });
  if (product.isNewArrival) badges.push({ label: "New", tone: "bg-gold-400 text-maroon-950" });
  if (off >= 5) badges.push({ label: `${off}% off`, tone: "bg-success text-white" });
  if (!badges.length) return null;
  return (
    <ul className={cn("flex flex-col items-start gap-1", className)} aria-label="Labels">
      {badges.slice(0, 2).map((b) => (
        <li key={b.label} className={cn("rounded-full px-2.5 py-[3px] text-[0.64rem] font-semibold uppercase tracking-wide shadow-sm", b.tone)}>
          {b.label}
        </li>
      ))}
    </ul>
  );
}
