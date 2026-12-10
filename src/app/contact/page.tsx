import type { Metadata } from "next";
import { AtSign, Clock, Mail, MapPin, Phone, Store } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { generalEnquiryMessage } from "@/lib/whatsapp";
import { PLACEHOLDER, WHATSAPP_NUMBER, siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact & WhatsApp",
  description: "Contact KRIDAAN Collections on WhatsApp for product enquiries, availability, retail and wholesale orders.",
  alternates: { canonical: "/contact" },
};

const wholesaleMessage = [
  "Hello KRIDAAN Collections!",
  "I'm interested in wholesale / bulk pricing.",
  "Please share your catalogue and wholesale terms.",
  "Thank you!",
].join("\n");

function Row({ icon: Icon, label, value, href }: { icon: typeof Phone; label: string; value: string; href?: string }) {
  return (
    <li className="flex gap-4 rounded-2xl border border-cream-200 bg-white p-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-maroon-100 text-maroon-700">
        <Icon className="size-5" strokeWidth={1.6} aria-hidden="true" />
      </span>
      <span>
        <span className="block text-xs uppercase tracking-[0.18em] text-gold-600">{label}</span>
        {value ? (
          href ? (
            <a href={href} className="mt-0.5 block text-ink hover:text-maroon-700">
              {value}
            </a>
          ) : (
            <span className="mt-0.5 block text-ink">{value}</span>
          )
        ) : (
          <span className="mt-0.5 block italic text-muted/70">{PLACEHOLDER}</span>
        )}
      </span>
    </li>
  );
}

export default function ContactPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
        eyebrow="We're happy to help"
        title="Contact & WhatsApp"
        description="The quickest way to reach us is WhatsApp. Send a product, your wishlist, or any question about our collections."
      />
      <div className="container-page grid gap-8 py-10 md:py-16 lg:grid-cols-[1.1fr_1fr]">
        <section className="bg-weave rounded-3xl p-7 text-ivory md:p-10" aria-labelledby="wa-heading">
          <h2 id="wa-heading" className="text-[2rem] font-semibold leading-tight md:text-[2.6rem]">
            Chat with KRIDAAN Collections
          </h2>
          <p className="mt-3 max-w-md leading-relaxed text-ivory/80">
            Ask about availability, prices, more photos, colours, blouse stitching or delivery. Retail and wholesale
            enquiries are equally welcome.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <WhatsAppButton message={generalEnquiryMessage()} size="lg">
              General enquiry
            </WhatsAppButton>
            <WhatsAppButton message={wholesaleMessage} size="lg" variant="outline">
              Wholesale enquiry
            </WhatsAppButton>
          </div>
          <p className="mt-6 text-sm text-ivory/70">
            WhatsApp opens with a message ready – you only need to press <strong>Send</strong>.
          </p>
          {!WHATSAPP_NUMBER && (
            <p className="mt-4 rounded-xl border border-gold-400/40 bg-maroon-950/30 p-3 text-xs text-gold-200">
              Placeholder: the business WhatsApp number has not been configured yet, so WhatsApp will ask which chat to use.
            </p>
          )}
        </section>

        <section aria-labelledby="details-heading">
          <h2 id="details-heading" className="text-[1.8rem] font-semibold text-maroon-800">
            Store details
          </h2>
          <ul className="mt-4 grid gap-3">
            <Row icon={Store} label="Business" value={siteConfig.name} />
            <Row icon={MapPin} label="Address" value={siteConfig.address} href={siteConfig.mapUrl || undefined} />
            <Row icon={Phone} label="Phone" value={siteConfig.phone} href={siteConfig.phone ? `tel:${siteConfig.phone.replace(/\s/g, "")}` : undefined} />
            <Row icon={Mail} label="Email" value={siteConfig.email} href={siteConfig.email ? `mailto:${siteConfig.email}` : undefined} />
            <Row icon={Clock} label="Business hours" value={siteConfig.businessHours} />
            <Row icon={AtSign} label="Instagram" value={siteConfig.social.instagram} href={siteConfig.social.instagram || undefined} />
          </ul>
        </section>
      </div>
    </>
  );
}
