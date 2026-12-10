import { Heart, MessageSquareText, Truck } from "lucide-react";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { generalEnquiryMessage } from "@/lib/whatsapp";
import Link from "next/link";

const steps = [
  { icon: Heart, title: "Save favourites", text: "Tap the heart on any product to add it to your wishlist." },
  { icon: MessageSquareText, title: "Enquire on WhatsApp", text: "Send one product or your whole wishlist in a single tap." },
  { icon: Truck, title: "We confirm personally", text: "Our team shares availability, final price and delivery details." },
];

export function WhatsAppSection({ eyebrow, title, text }: { eyebrow?: string; title?: string; text?: string } = {}) {
  return (
    <div className="bg-weave relative overflow-hidden rounded-3xl px-6 py-10 text-ivory md:px-14 md:py-14">
      <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full border border-gold-400/20" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-8 -top-8 size-48 rounded-full border border-gold-400/20" aria-hidden="true" />
      <div className="relative grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <div>
          <p className="text-[0.78rem] font-semibold uppercase tracking-[0.24em] text-cream-100">{eyebrow || "Shop with a personal touch"}</p>
          <h2 className="mt-2 text-[2rem] font-semibold leading-tight md:text-5xl">{title || "Order easily on WhatsApp"}</h2>
          <p className="mt-3 max-w-md leading-relaxed text-ivory/80">
            {text ||
              "No sign-up and no online payment. Message us about any product and we’ll help you choose, confirm availability and arrange your order. Wholesale and bulk enquiries are welcome."}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <WhatsAppButton message={generalEnquiryMessage()} size="lg">
              Chat with us
            </WhatsAppButton>
            <Link href="/wishlist" className="inline-flex h-14 items-center rounded-full border border-ivory/40 px-7 font-medium transition hover:bg-ivory/10">
              View my wishlist
            </Link>
          </div>
        </div>
        <ol className="grid gap-4 sm:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="rounded-2xl border border-gold-400/25 bg-maroon-950/25 p-5">
              <span className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-full bg-gold-400 text-maroon-950">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-serif text-4xl font-semibold text-gold-400/40">0{i + 1}</span>
              </span>
              <p className="mt-4 font-serif text-xl font-semibold">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-ivory/75">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
