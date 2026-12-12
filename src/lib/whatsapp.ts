import { WHATSAPP_NUMBER } from "@/config/site";
import { formatPrice } from "@/lib/format";

/**
 * Build a WhatsApp Click-to-Chat URL with a pre-filled, URL-encoded message.
 * The customer still has to press Send inside WhatsApp.
 */
export function whatsappUrl(message: string, number: string = WHATSAPP_NUMBER): string {
  const text = encodeURIComponent(message);
  return number ? `https://wa.me/${number}?text=${text}` : `https://wa.me/?text=${text}`;
}

export interface EnquiryItem {
  name: string;
  price: number;
  url: string;
  id?: string;
}

export function productEnquiryMessage(item: EnquiryItem): string {
  return [
    "Hello KRIDAAN Collections!",
    "I'm interested in this product:",
    "",
    `*${item.name}* – ${formatPrice(item.price)}`,
    item.id ? `Product ID: ${item.id}` : null,
    item.url,
    "",
    "Please share availability and purchasing details.",
    "Thank you!",
  ]
    .filter((l) => l !== null)
    .join("\n");
}

export function wishlistEnquiryMessage(items: EnquiryItem[]): string {
  const lines = items.flatMap((item, i) => [
    `${i + 1}. *${item.name}* – ${formatPrice(item.price)}`,
    item.url,
    "",
  ]);
  const total = items.reduce((sum, i) => sum + i.price, 0);
  return [
    "Hello KRIDAAN Collections!",
    "I'm interested in these products:",
    "",
    ...lines,
    `Total displayed price: ${formatPrice(total)}`,
    "",
    "Please share availability and purchasing details.",
    "Thank you!",
  ].join("\n");
}

export function generalEnquiryMessage(): string {
  return [
    "Hello KRIDAAN Collections!",
    "I would like to know more about your latest collections and prices.",
    "Thank you!",
  ].join("\n");
}

/** Absolute product URL. On the client prefer window.location.origin so links always match the live domain. */
export function productUrl(slug: string, origin: string): string {
  return `${origin.replace(/\/$/, "")}/product/${slug}`;
}
