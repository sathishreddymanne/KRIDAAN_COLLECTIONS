import Link from "next/link";
import type { ProductSummary } from "@/types/catalog";
import { ProductImage } from "./ProductImage";
import { PriceTag } from "./PriceTag";
import { ProductBadges } from "./ProductBadges";
import { WishlistButton } from "./WishlistButton";
import { WhatsAppEnquiryButton } from "./ProductActions";
import { QuickViewButton } from "./QuickView";
import { cn } from "@/lib/format";

interface Props {
  product: ProductSummary;
  priority?: boolean;
  className?: string;
  sizes?: string;
}

export function ProductCard({ product, priority = false, className, sizes }: Props) {
  const soldOut = product.availability === "out_of_stock";
  return (
    <article className={cn("ui-card group relative flex flex-col", className)}>
      <div className="relative overflow-hidden rounded-2xl bg-cream-100 shadow-soft">
        <div className="relative aspect-[4/5]">
            <ProductImage
              src={product.image}
              alt=""
              fill
              priority={priority}
              sizes={sizes ?? "(min-width: 1280px) 300px, (min-width: 768px) 30vw, 46vw"}
              className={cn(
                "object-cover transition duration-700 ease-out group-hover:scale-[1.04]",
                soldOut && "opacity-60 grayscale-[35%]",
              )}
            />
        </div>
        <ProductBadges product={product} className="pointer-events-none absolute left-2.5 top-2.5" />
        <WishlistButton productId={product.id} productName={product.name} className="absolute right-2 top-2 z-10" />
        {soldOut && (
          <span className="pointer-events-none absolute inset-x-2.5 bottom-2.5 rounded-full bg-ink/80 py-1.5 text-center text-[0.68rem] font-medium uppercase tracking-wider text-ivory">
            Currently unavailable
          </span>
        )}
        {!soldOut && <QuickViewButton product={product} className="absolute bottom-2 right-2 z-10" />}
      </div>
      <div className="flex flex-1 flex-col px-0.5 pt-3">
        <p className="text-[0.65rem] font-medium uppercase tracking-[0.16em] text-gold-600">{product.categoryName}</p>
        <h3 className="mt-1 font-sans text-[0.9rem] font-normal leading-snug text-ink md:text-[0.95rem]">
          <Link href={`/product/${product.slug}`} className="line-clamp-2 after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-focus-within:underline">
            {product.name}
          </Link>
        </h3>
        <PriceTag price={product.price} originalPrice={product.originalPrice} className="mt-1.5" />
        <div className="mt-auto pt-2.5">
          <WhatsAppEnquiryButton product={product} size="card" className="relative z-[1] w-full" />
        </div>
      </div>
    </article>
  );
}
