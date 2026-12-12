// Runs before every build (npm "prebuild").
// Makes a JPG copy of every product photo in public/share/<slug>-<n>.jpg.
// WhatsApp shows these reliably – as the picture in the link preview and when a photo link is tapped
// (product photos are stored as WebP, which WhatsApp previews do not always show).
import { mkdir, readFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const out = path.join(root, "public", "share");
const placeholder = "/images/placeholder-product.webp";

const { products = [] } = JSON.parse(await readFile(path.join(root, "content", "products.json"), "utf8"));
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

let made = 0;
for (const p of products) {
  if (typeof p?.slug !== "string" || !/^[a-z0-9-]+$/.test(p.slug)) continue;
  const images = (Array.isArray(p.images) ? p.images : []).filter((i) => typeof i === "string" && i.startsWith("/"));
  const list = images.length ? images : [placeholder];
  for (const [i, src] of list.entries()) {
    const file = path.join(root, "public", src);
    if (!existsSync(file)) {
      console.warn(`[share-images] missing ${src} (${p.slug})`);
      continue;
    }
    await sharp(file)
      .rotate()
      .resize({ width: 1000, height: 1250, fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 78, mozjpeg: true })
      .toFile(path.join(out, `${p.slug}-${i + 1}.jpg`));
    made++;
  }
}
console.log(`[share-images] ${made} WhatsApp photos ready in public/share`);
