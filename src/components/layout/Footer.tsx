import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { topCategories } from "@/lib/catalog";
import { appearance, navigation } from "@/lib/content";
import { PLACEHOLDER, siteConfig } from "@/config/site";
import { Logo } from "./Logo";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { LotusDivider } from "@/components/ui/Lotus";
import { generalEnquiryMessage } from "@/lib/whatsapp";

const collectionLinks = navigation.footer.collections;
const helpLinks = navigation.footer.help;

function Detail({ icon: Icon, label, value, href }: { icon: typeof Phone; label: string; value: string; href?: string }) {
  const text = value || PLACEHOLDER;
  return (
    <li className="flex gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden="true" />
      <span>
        <span className="sr-only">{label}: </span>
        {value && href ? (
          <a href={href} className="hover:text-gold-200">
            {text}
          </a>
        ) : (
          <span className={value ? "" : "italic text-ivory/50"} title={value ? undefined : "Placeholder – details will be added"}>
            {value ? text : `${label}: ${text}`}
          </span>
        )}
      </span>
    </li>
  );
}

export function Footer() {
  return (
    <footer className="bg-velvet text-ivory/85">
      <div className="border-b border-gold-500/25">
        <div className="container-page flex flex-col items-center py-10 text-center">
          <Logo size="lg" stacked />
          {siteConfig.tagline && <p className="mt-3 font-serif text-xl italic text-gold-200 md:text-2xl">{siteConfig.tagline}</p>}
          <LotusDivider tone="foil" className="mt-3" />
          <p className="mt-3 text-[0.74rem] font-medium uppercase tracking-[0.24em] text-cream-100 md:text-[0.8rem]">
            Sarees · Handlooms · Dress Materials · Women&apos;s &amp; Kids Fashion Wear
          </p>
        </div>
      </div>
      <div className="container-page grid gap-10 py-12 md:grid-cols-2 md:py-16 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div>
          <h2 className="font-serif text-xl font-semibold text-gold-300">{siteConfig.name}</h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/75">{siteConfig.description}</p>
          <WhatsAppButton message={generalEnquiryMessage()} className="mt-6" size="sm">
            Chat on WhatsApp
          </WhatsAppButton>
        </div>

        <div>
          <h2 className="font-serif text-xl font-semibold text-gold-300">Shop</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {topCategories.map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`} className="transition hover:text-gold-200">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-serif text-xl font-semibold text-gold-300">Collections</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {collectionLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition hover:text-gold-200">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <h2 className="mt-8 font-serif text-xl font-semibold text-gold-300">Help</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {helpLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition hover:text-gold-200">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-serif text-xl font-semibold text-gold-300">Visit &amp; Contact</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <Detail icon={MapPin} label="Store address" value={siteConfig.address} href={siteConfig.mapUrl || undefined} />
            <Detail icon={Phone} label="Phone" value={siteConfig.phone} href={siteConfig.phone ? `tel:${siteConfig.phone.replace(/\s/g, "")}` : undefined} />
            <Detail icon={Mail} label="Email" value={siteConfig.email} href={siteConfig.email ? `mailto:${siteConfig.email}` : undefined} />
            <Detail icon={Clock} label="Business hours" value={siteConfig.businessHours} />
          </ul>
          <p className="mt-6 rounded-xl border border-gold-500/30 bg-maroon-950/30 p-4 text-xs leading-relaxed text-ivory/70">
            We do not take online payments. Browse, save your favourites and enquire on WhatsApp – our team will confirm
            availability, pricing and delivery personally.
          </p>
        </div>
      </div>
      <div className="border-t border-gold-500/20">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-ivory/60 sm:flex-row">
          <p>© {siteConfig.name}. All rights reserved.</p>
          <p className="font-serif italic text-gold-200/80">{appearance.footerNote || siteConfig.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
