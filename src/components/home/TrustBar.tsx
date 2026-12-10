import { BadgeIndianRupee, Gem, MessageCircleHeart, Sparkles } from "lucide-react";

const items = [
  { icon: BadgeIndianRupee, title: "Affordable & Wholesale", text: "Honest prices, bulk rates on request" },
  { icon: Gem, title: "Quality Collections", text: "Every piece checked by family" },
  { icon: Sparkles, title: "Latest Trends", text: "New arrivals every week" },
  { icon: MessageCircleHeart, title: "Order on WhatsApp", text: "Personal help, no online payment" },
];

export function TrustBar() {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
      {items.map(({ icon: Icon, title, text }) => (
        <li key={title} className="ui-glass flex items-start gap-3 rounded-2xl border border-cream-200 bg-cream-50 p-3.5 md:p-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-maroon-100 text-maroon-700">
            <Icon className="size-5" strokeWidth={1.6} aria-hidden="true" />
          </span>
          <span>
            <span className="block text-[0.82rem] font-semibold leading-tight text-maroon-800 md:text-sm">{title}</span>
            <span className="mt-0.5 block text-[0.72rem] leading-snug text-muted md:text-xs">{text}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
