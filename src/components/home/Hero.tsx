import { getImageProps } from "next/image";
import { bannerSlides } from "@/lib/content";
import { HeroSlider, type HeroSlideView } from "./HeroSlider";

/** Builds art-directed (mobile / desktop) responsive images on the server. */
export function Hero() {
  const slides: HeroSlideView[] = bannerSlides.map((s, i) => {
    const common = { alt: "", sizes: "100vw", priority: i === 0, quality: 75 };
    const { props: desktop } = getImageProps({ ...common, src: s.image, width: 1920, height: 960 });
    const { props: mobile } = getImageProps({ ...common, src: s.mobileImage, width: 900, height: 1200 });
    const { srcSet: _d, ...img } = mobile;
    void _d;
    return {
      eyebrow: s.eyebrow,
      title: s.title,
      text: s.text,
      cta: s.cta,
      secondaryCta: s.secondaryCta,
      photo: Boolean(s.photo),
      start: s.start ?? null,
      end: s.end ?? null,
      desktopSrcSet: desktop.srcSet ?? "",
      mobileSrcSet: mobile.srcSet ?? "",
      img: { ...img, style: undefined } as HeroSlideView["img"],
    };
  });
  if (!slides.length) return null;
  return <HeroSlider slides={slides} />;
}
