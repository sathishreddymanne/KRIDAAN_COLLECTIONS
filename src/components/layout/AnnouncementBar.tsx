import { announcements, promotionHref, promotionsFor } from "@/lib/content";
import { AnnouncementTicker, type TickerMessage } from "./AnnouncementTicker";

const STYLE: Record<string, string> = {
  maroon: "border-gold-500/25 bg-maroon-950 text-ivory",
  gold: "border-gold-600/30 bg-gold-300 text-maroon-950",
  ivory: "border-cream-300 bg-cream-100 text-maroon-800",
  green: "border-emerald-900/30 bg-emerald-800 text-ivory",
  black: "border-white/10 bg-neutral-900 text-ivory",
};

/** Top strip. Messages + offers placed in "Announcement bar". Removed completely when switched off. */
export function AnnouncementBar() {
  if (!announcements.enabled) return null;
  const messages: TickerMessage[] = [
    ...announcements.messages.map((m) => ({ id: m.id, text: m.text, href: m.href || "", start: m.start, end: m.end })),
    ...promotionsFor("announcement").map((p) => ({
      id: `promo-${p.id}`,
      text: [p.discount ? `${p.discount}% OFF` : "", p.title, p.subtitle].filter(Boolean).join(" · "),
      href: promotionHref(p),
      start: p.start,
      end: p.end,
      hideWhenExpired: p.hideWhenExpired,
    })),
  ];
  if (!messages.length) return null;
  return (
    <div className={`border-b ${STYLE[announcements.style]}`}>
      <AnnouncementTicker messages={messages} seconds={announcements.rotateSeconds} />
    </div>
  );
}
