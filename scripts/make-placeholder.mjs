// Generates the branded fallback image used when a product image is missing or broken.
import sharp from "sharp";
import path from "node:path";
const out = path.resolve(import.meta.dirname, "..", "public", "images", "placeholder-product.webp");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
<rect width="800" height="1000" fill="#f6efe3"/>
<g fill="none" stroke="#d3b06a" stroke-width="3"><path d="M300 640V440a100 100 0 0 1 200 0v200Z" fill="#eee2cf"/></g>
<text x="400" y="600" text-anchor="middle" font-family="Georgia, serif" font-size="120" fill="#6b1229">K</text>
<text x="400" y="720" text-anchor="middle" font-family="Georgia, serif" font-size="30" letter-spacing="10" fill="#957230">KRIDAAN</text>
<text x="400" y="770" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#6f5d5f">Image coming soon</text>
</svg>`;
await sharp(Buffer.from(svg)).webp({ quality: 80 }).toFile(out);
console.log("wrote", out);
