"use client";

import { useRef, useState } from "react";
import { Expand } from "lucide-react";
import { ProductImage } from "./ProductImage";
import { ImageZoomViewer } from "./ImageZoomViewer";
import { WishlistButton } from "./WishlistButton";
import { cn } from "@/lib/format";

interface Props {
  images: string[];
  name: string;
  soldOut?: boolean;
  /** shows the heart (adds to cart) on the photo */
  productId?: string;
}

/** Swipeable gallery (scroll-snap) with thumbnails – no carousel library needed. */
export function ProductGallery({ images, name, soldOut, productId }: Props) {
  const [active, setActive] = useState(0);
  const [viewer, setViewer] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" });
    setActive(i);
  };

  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const i = Math.round(track.scrollLeft / track.clientWidth);
    if (i !== active) setActive(i);
  };

  return (
    <div className="flex flex-col gap-3 lg:flex-row-reverse lg:gap-4">
      <div className="relative flex-1">
        <div
          ref={trackRef}
          onScroll={onScroll}
          className="no-scrollbar flex aspect-[4/5] touch-pan-x touch-pan-y snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-none bg-cream-100 sm:rounded-3xl"
          aria-roledescription="carousel"
          aria-label={`${name} images`}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") goTo(Math.min(images.length - 1, active + 1));
            if (e.key === "ArrowLeft") goTo(Math.max(0, active - 1));
            if (e.key === "Enter") setViewer(active);
          }}
        >
          {images.map((src, i) => (
            <div
              key={src + i}
              className="relative h-full w-full shrink-0 cursor-zoom-in snap-center"
              onClick={() => setViewer(i)}
              aria-roledescription="slide"
              aria-label={`Image ${i + 1} of ${images.length}`}
            >
              <ProductImage
                src={src}
                alt={i === 0 ? name : `${name} – view ${i + 1}`}
                fill
                priority={i === 0}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className={cn("object-cover", soldOut && "opacity-70 grayscale-[30%]")}
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setViewer(active)}
          className={cn(
            "absolute right-3 grid h-10 w-10 place-items-center rounded-full bg-ivory/90 text-maroon-800 shadow-md backdrop-blur transition hover:bg-ivory",
            productId ? "top-16" : "top-3",
          )}
          aria-label="Open photo full screen to zoom"
        >
          <Expand className="h-[18px] w-[18px]" />
        </button>
        {productId && (
          <WishlistButton productId={productId} productName={name} icon="heart" className="absolute right-3 top-3 z-10 size-11" />
        )}
        {images.length > 1 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5 lg:hidden">
            {images.map((_, i) => (
              <span
                key={i}
                className={cn("h-1.5 rounded-full bg-ivory shadow transition-all", i === active ? "w-5 opacity-100" : "w-1.5 opacity-60")}
              />
            ))}
          </div>
        )}
      </div>

      {images.length > 1 && (
        <ul className="no-scrollbar flex gap-2 overflow-x-auto px-4 sm:px-0 lg:w-20 lg:flex-col" aria-label="Choose image">
          {images.map((src, i) => (
            <li key={src + i} className="shrink-0">
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === active}
                className={cn(
                  "relative block aspect-[4/5] w-16 overflow-hidden rounded-xl border-2 bg-cream-100 transition lg:w-20",
                  i === active ? "border-maroon-700" : "border-transparent opacity-70 hover:opacity-100",
                )}
              >
                <ProductImage src={src} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {viewer !== null && (
        <ImageZoomViewer
          images={images}
          name={name}
          start={viewer}
          onClose={(i) => {
            setViewer(null);
            const track = trackRef.current;
            if (track) track.scrollTo({ left: i * track.clientWidth });
            setActive(i);
          }}
        />
      )}
    </div>
  );
}
