import { getImageProps } from "next/image";
import { bannerSlides } from "@/lib/content";
import { HeroSlider, type HeroSlideView } from "./HeroSlider";

/** Builds responsive banner images on the server – one photo, the same on phones and computers. */
export function Hero() {
  const slides: HeroSlideView[] = bannerSlides.map((s, i) => {
    const common = { alt: "", sizes: "100vw", priority: i === 0, quality: 75 };
    const { props } = getImageProps({ ...common, src: s.image, width: 1920, height: 960 });
    const { srcSet, ...img } = props;
    return {
      eyebrow: s.eyebrow,
      title: s.title,
      text: s.text,
      cta: s.cta,
      secondaryCta: s.secondaryCta,
      photo: Boolean(s.photo),
      start: s.start ?? null,
      end: s.end ?? null,
      img: { ...img, srcSet, style: undefined } as HeroSlideView["img"],
    };
  });
  if (!slides.length) return null;
  return <HeroSlider slides={slides} />;
}
