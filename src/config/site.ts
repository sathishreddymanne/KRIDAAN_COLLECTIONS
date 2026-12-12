import site from "@content/site.json";

/**
 * WhatsApp number used for all Click-to-Chat links.
 * Format: country code + number, digits only (e.g. 919876543210).
 * Set NEXT_PUBLIC_WHATSAPP_NUMBER in .env.local / Vercel, or fill
 * "whatsappNumber" in content/site.json. Env var takes priority.
 * When empty, WhatsApp opens with the message ready and the customer picks the chat.
 */
export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || site.contact.whatsappNumber || "").replace(/\D/g, "");

/** Public site URL (used for canonical URLs, sitemap & share links rendered on the server). */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");

/**
 * Website look. "glass" = trial liquid-glass design (frosted panels, floating bottom bar).
 * Set to "classic" to go back to the previous design – nothing else needs to change.
 * All glass styling lives in src/app/glass.css.
 */
export const UI_STYLE: "glass" | "classic" = "glass";

/** Placeholder text shown wherever business details are not provided yet. */
export const PLACEHOLDER = "To be updated";

/** Joins the filled-in address parts into one display line (empty when nothing is filled yet). */
function formatAddress(a: typeof site.address): string {
  const cityLine = [a.city, a.pincode].filter(Boolean).join(" – ");
  const parts = [a.line1, a.line2, a.area, cityLine, a.state];
  // Country alone is not an address: only show it once something else is filled.
  if (parts.some(Boolean)) parts.push(a.country);
  return parts.map((p) => p.trim()).filter(Boolean).join(", ");
}

/**
 * Everything the UI needs about the business, read from content/site.json.
 * Components should import from here, never from the JSON file directly.
 */
export const siteConfig = {
  name: site.brand.name,
  tagline: site.brand.tagline,
  description: site.brand.description,
  logo: site.brand.logo,
  phone: site.contact.phone,
  email: site.contact.email,
  /** Formatted single-line address ("" until filled in) */
  address: formatAddress(site.address),
  /** Structured address parts (for SEO structured data) */
  addressParts: site.address,
  mapUrl: site.address.mapUrl,
  businessHours: site.businessHours,
  /** round button in the bottom corner (chosen in the admin under Contact & social) */
  floatingButton: (["call", "whatsapp", "both", "none"].includes((site as { floatingButton?: string }).floatingButton ?? "")
    ? (site as { floatingButton?: string }).floatingButton
    : "call") as "call" | "whatsapp" | "both" | "none",
  /** number for "Call" buttons: the phone number, or the WhatsApp number when no phone is filled in */
  callHref: (() => {
    const n = site.contact.phone.replace(/\D/g, "");
    if (n.length === 10) return `tel:+91${n}`; // mobile number without country code
    if (n.startsWith("0") && n.length >= 10) return `tel:${n}`; // landline with STD code, e.g. 040…
    if (n.length > 10) return `tel:+${n}`; // already has the country code
    return WHATSAPP_NUMBER ? `tel:+${WHATSAPP_NUMBER}` : "";
  })(),
  social: site.social,
} as const;
