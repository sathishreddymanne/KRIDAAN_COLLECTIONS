const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** ₹8,499 */
export function formatPrice(value: number): string {
  return inr.format(value);
}

/** Whole-number discount percentage, or 0 if there is no valid original price. */
export function discountPercent(price: number, originalPrice: number | null | undefined): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export const availabilityLabel = {
  in_stock: "In stock",
  limited: "Only a few left",
  out_of_stock: "Currently unavailable",
} as const;

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
