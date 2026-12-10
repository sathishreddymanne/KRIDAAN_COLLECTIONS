import { discountPercent, formatPrice, cn } from "@/lib/format";

interface Props {
  price: number;
  originalPrice?: number | null;
  size?: "sm" | "lg";
  className?: string;
}

export function PriceTag({ price, originalPrice, size = "sm", className }: Props) {
  const off = discountPercent(price, originalPrice);
  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}>
      <span className="sr-only">Price:</span>
      <span className={cn("font-semibold text-maroon-800", size === "lg" ? "text-3xl" : "text-[1.02rem]")}>{formatPrice(price)}</span>
      {off > 0 && originalPrice && (
        <>
          <span className="sr-only">Original price:</span>
          <s className={cn("text-muted/80", size === "lg" ? "text-lg" : "text-xs")}>{formatPrice(originalPrice)}</s>
          <span className={cn("font-semibold text-success", size === "lg" ? "text-base" : "text-xs")}>{off}% off</span>
        </>
      )}
    </p>
  );
}
