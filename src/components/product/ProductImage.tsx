"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

export const PLACEHOLDER_IMAGE = "/images/placeholder-product.webp";

/** next/image with a graceful branded fallback when an image is missing or broken. */
export function ProductImage({ src, alt, ...rest }: ImageProps) {
  const [failedSrc, setFailedSrc] = useState<ImageProps["src"] | null>(null);
  const broken = failedSrc !== null && failedSrc === src;
  return (
    <Image
      {...rest}
      src={broken ? PLACEHOLDER_IMAGE : src}
      alt={alt}
      onError={() => setFailedSrc(src)}
    />
  );
}
