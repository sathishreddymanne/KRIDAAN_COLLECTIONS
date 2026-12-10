import Link from "next/link";
import Image from "next/image";

const values = [
  { title: "Quality first", text: "Fabrics, weaves and finishing checked piece by piece." },
  { title: "Fair pricing", text: "Affordable retail prices and wholesale rates for bulk buyers." },
  { title: "Tradition & trend", text: "Timeless handlooms alongside the latest designs." },
];

export function AboutSection({ eyebrow, title, text }: { eyebrow?: string; title?: string; text?: string } = {}) {
  return (
    <div className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
      <div className="relative mx-auto w-full max-w-md md:max-w-none">
        <div className="relative aspect-square overflow-hidden rounded-3xl border-[3px] border-gold-400/70 shadow-lift ring-8 ring-gold-200/40">
          <Image src="/images/brand/kridaan-logo.webp" alt="KRIDAAN – Tradition Woven with Elegance. Sarees, handlooms, dress materials, women’s and kids fashion wear." fill sizes="(min-width: 768px) 45vw, 90vw" className="object-cover" />
        </div>
        <div className="bg-velvet absolute -bottom-5 right-2 rounded-2xl border border-gold-400/50 px-5 py-4 text-ivory shadow-lift md:-right-6">
          <p className="font-serif text-2xl font-semibold leading-none text-gold-300">Family run</p>
          <p className="mt-1 text-xs text-ivory/80">Personal service, every order</p>
        </div>
      </div>
      <div>
        <p className="text-[0.7rem] font-medium uppercase tracking-[0.3em] text-gold-600">{eyebrow || "About KRIDAAN Collections"}</p>
        <h2 className="mt-2 text-[2rem] font-semibold leading-tight text-maroon-800 md:text-[2.8rem]">
          {title || "A family boutique for sarees & ethnic wear"}
        </h2>
        <p className="mt-4 whitespace-pre-line leading-relaxed text-muted">
          {text ||
            "KRIDAAN Collections brings together beautiful sarees, handlooms, dress materials and festive wear for women and kids. We believe quality fashion should be within everyone’s reach – so we offer fair retail prices, special wholesale pricing, and the warm, personal service of a family business."}
        </p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-3">
          {values.map((v) => (
            <li key={v.title} className="rounded-2xl border border-cream-200 bg-cream-50 p-4">
              <p className="font-serif text-lg font-semibold text-maroon-800">{v.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{v.text}</p>
            </li>
          ))}
        </ul>
        <Link href="/about" className="mt-6 inline-flex h-12 items-center rounded-full border border-maroon-700 px-6 text-[0.95rem] font-medium text-maroon-800 transition hover:bg-maroon-800 hover:text-ivory">
          Our story
        </Link>
      </div>
    </div>
  );
}
