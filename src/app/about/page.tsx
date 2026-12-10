import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { WhatsAppSection } from "@/components/home/WhatsAppSection";
import { categories } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "About Us",
  description: "KRIDAAN Collections is a family-run boutique for sarees, handlooms, dress materials and ethnic wear at affordable and wholesale prices.",
  alternates: { canonical: "/about" },
};

const promises = [
  { title: "Quality you can feel", text: "We select fabrics and weaves carefully and check every piece before it reaches you." },
  { title: "Affordable & wholesale", text: "Fair retail prices for every budget, plus special rates for boutiques and bulk buyers." },
  { title: "Tradition meets trend", text: "Classic handlooms and regional weaves sit alongside the season's latest designs." },
  { title: "Personal service", text: "Talk to real people on WhatsApp – we help you choose, confirm and deliver." },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]} eyebrow="Our story" title="About KRIDAAN Collections" />
      <section className="container-page grid items-center gap-10 py-12 md:grid-cols-2 md:gap-16 md:py-20">
        <div className="relative aspect-square overflow-hidden rounded-3xl border-[3px] border-gold-400/70 shadow-lift ring-8 ring-gold-200/40">
          <Image src="/images/brand/kridaan-logo.webp" alt="KRIDAAN – Tradition Woven with Elegance" fill priority sizes="(min-width: 768px) 45vw, 92vw" className="object-cover" />
        </div>
        <div>
          <p className="font-script text-gold-deep text-5xl leading-none md:text-6xl">Tradition Woven with Elegance</p>
          <h2 className="mt-4 text-[2rem] font-semibold leading-tight text-maroon-800 md:text-[2.8rem]">Fashion for every family, at honest prices</h2>
          <div className="mt-5 space-y-4 leading-relaxed text-muted">
            <p>
              KRIDAAN Collections is a family business built on a simple idea: beautiful, good-quality ethnic wear should be
              easy to find and fairly priced. From rich silk and handloom sarees to everyday cottons, dress materials, women&apos;s
              fashion and kids wear, we bring together collections for every occasion.
            </p>
            <p>
              We serve both retail customers and wholesale buyers. Whether you are choosing a single saree for a celebration or
              stocking a boutique, you&apos;ll get the same care and attention from our family.
            </p>
            <p>
              There is no online payment on this website. Save your favourites to the wishlist and message us on WhatsApp –
              we&apos;ll confirm availability, final prices and delivery personally.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-cream-100/70 py-12 md:py-20">
        <div className="container-page">
          <h2 className="text-center text-[2rem] font-semibold text-maroon-800 md:text-[2.6rem]">Our promise</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {promises.map((p, i) => (
              <li key={p.title} className="rounded-3xl border border-cream-200 bg-ivory p-6">
                <span className="font-serif text-4xl font-semibold text-gold-400">0{i + 1}</span>
                <h3 className="mt-2 text-xl font-semibold text-maroon-800">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{p.text}</p>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap justify-center gap-2">
            {categories.map((c) => (
              <Link key={c.slug} href={`/category/${c.slug}`} className="rounded-full border border-cream-300 bg-white px-4 py-2 text-sm text-maroon-800 hover:border-maroon-700/50">
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-12 md:py-20">
        <WhatsAppSection />
      </section>
    </>
  );
}
