#!/usr/bin/env node
/**
 * Builds the homepage hero images from a portrait photo.
 *   node scripts/make-hero-photo.mjs [source] [name]
 * defaults: assets/hero/kridaan-store-photo.webp → public/images/banners/hero-store-photo(.webp|-mobile.webp)
 *
 * Desktop (1920×960): the photo at full height on the right, fading into crimson velvet
 * on the left (where the slide text sits).
 * Mobile (900×1200): the photo itself, cropped to 3:4.
 */
import sharp from "sharp";
import path from "node:path";

const src = process.argv[2] ?? "assets/hero/kridaan-store-photo.webp";
const name = process.argv[3] ?? "hero-store-photo";
const out = (suffix) => path.join("public/images/banners", `${name}${suffix}.webp`);

const W = 1920, H = 960;
const meta = await sharp(src).metadata();
const photoW = Math.round((meta.width / meta.height) * H);
const left = W - photoW - 60;

// crimson velvet background, like the logo
const bg = await sharp(Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><defs>
  <linearGradient id="base" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="#7d1020"/><stop offset="0.55" stop-color="#5c0a18"/><stop offset="1" stop-color="#3d0611"/></linearGradient>
  <radialGradient id="glow" cx="0.15" cy="0.1" r="0.7"><stop offset="0" stop-color="#b02338" stop-opacity="0.55"/><stop offset="1" stop-color="#b02338" stop-opacity="0"/></radialGradient>
  <radialGradient id="shade" cx="0.55" cy="1.05" r="0.6"><stop offset="0" stop-color="#22040a" stop-opacity="0.7"/><stop offset="1" stop-color="#22040a" stop-opacity="0"/></radialGradient>
  <linearGradient id="fold" x1="0" y1="0" x2="1" y2="0.45"><stop offset="0.2" stop-color="#fff" stop-opacity="0"/><stop offset="0.33" stop-color="#fff" stop-opacity="0.05"/><stop offset="0.46" stop-color="#fff" stop-opacity="0"/><stop offset="0.6" stop-color="#000" stop-opacity="0.16"/><stop offset="0.72" stop-color="#000" stop-opacity="0"/></linearGradient>
  </defs><rect width="100%" height="100%" fill="url(#base)"/><rect width="100%" height="100%" fill="url(#glow)"/>
  <rect width="100%" height="100%" fill="url(#fold)"/><rect width="100%" height="100%" fill="url(#shade)"/></svg>`))
  .png()
  .toBuffer();

// photo with soft left/right edges so it melts into the background
const fade = 340;
const mask = Buffer.from(`<svg width="${photoW}" height="${H}"><defs><linearGradient id="g" x1="0" x2="1">
  <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="${fade / photoW}" stop-color="#fff"/>
  <stop offset="${1 - 60 / photoW}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  <rect width="100%" height="100%" fill="url(#g)"/></svg>`);
const photo = await sharp(src).resize(photoW, H).ensureAlpha()
  .composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();

await sharp(bg).composite([{ input: photo, left, top: 0 }]).webp({ quality: 86 }).toFile(out(""));
await sharp(src).resize(900, 1200, { fit: "cover", position: "top" }).webp({ quality: 86 }).toFile(out("-mobile"));
console.log("wrote", out(""), out("-mobile"));
