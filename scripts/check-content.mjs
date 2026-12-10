#!/usr/bin/env node
/**
 * Checks the files in content/ before you publish.
 *   npm run check:content
 *
 * It reports mistakes (the site would skip or misshow something) and
 * reminders (placeholders still empty). Exits with code 1 when there are mistakes.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];
const reminders = [];

function load(file) {
  const full = path.join(root, "content", file);
  try {
    return JSON.parse(fs.readFileSync(full, "utf8"));
  } catch (e) {
    errors.push(`content/${file}: cannot be read as JSON – ${e.message}`);
    return null;
  }
}

const publicFile = (p) => typeof p === "string" && p.startsWith("/") && fs.existsSync(path.join(root, "public", p));

// ---------- site.json ----------
const site = load("site.json");
if (site) {
  const empty = (v) => typeof v !== "string" || v.trim() === "";
  if (empty(site.brand?.name)) errors.push("site.json: brand.name is required");
  if (site.brand?.logo && !publicFile(site.brand.logo)) errors.push(`site.json: brand.logo file not found in public/: ${site.brand.logo}`);

  const wa = site.contact?.whatsappNumber ?? "";
  if (wa && !/^\d{10,15}$/.test(wa)) errors.push(`site.json: contact.whatsappNumber must be digits with country code (e.g. 919876543210), got "${wa}"`);
  const email = site.contact?.email ?? "";
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errors.push(`site.json: contact.email looks invalid: "${email}"`);
  const pin = site.address?.pincode ?? "";
  if (pin && !/^\d{6}$/.test(pin)) errors.push(`site.json: address.pincode must be 6 digits, got "${pin}"`);
  for (const [k, v] of Object.entries(site.social ?? {})) {
    if (v && !/^https?:\/\//.test(v)) errors.push(`site.json: social.${k} must be a full link starting with https://`);
  }
  if (site.address?.mapUrl && !/^https?:\/\//.test(site.address.mapUrl)) errors.push("site.json: address.mapUrl must be a full link starting with https://");

  const todo = [
    ["contact.phone", site.contact?.phone],
    ["contact.email", site.contact?.email],
    ["address.line1", site.address?.line1],
    ["address.city", site.address?.city],
    ["address.pincode", site.address?.pincode],
    ["address.mapUrl", site.address?.mapUrl],
    ["businessHours", site.businessHours],
    ["social.instagram", site.social?.instagram],
  ].filter(([, v]) => empty(v));
  if (todo.length) reminders.push(`site.json still to fill: ${todo.map(([k]) => k).join(", ")}`);
}

// ---------- categories.json ----------
const cats = load("categories.json");
const categorySlugs = new Set((cats?.categories ?? []).map((c) => c.slug));
for (const c of cats?.categories ?? []) {
  if (c.image && !publicFile(c.image)) errors.push(`categories.json: image not found for ${c.slug}: ${c.image}`);
  if (c.parent && !categorySlugs.has(c.parent)) errors.push(`categories.json: ${c.slug} has unknown parent "${c.parent}"`);
  if (c.parent && (cats.categories.find((x) => x.slug === c.parent)?.parent ?? null)) errors.push(`categories.json: ${c.slug} – only two levels are supported`);
}

// ---------- collections.json ----------
const cols = load("collections.json");
for (const c of cols?.collections ?? []) {
  if (c.rule?.type === "category" && !categorySlugs.has(c.rule.category)) errors.push(`collections.json: collection "${c.slug}" uses unknown category "${c.rule.category}"`);
}

// ---------- banners.json ----------
const banners = load("banners.json");
for (const s of banners?.slides ?? []) {
  for (const key of ["image", "mobileImage"]) if (!publicFile(s[key])) errors.push(`banners.json: slide "${s.title}" ${key} not found: ${s[key]}`);
}

// ---------- homepage.json ----------
const home = load("homepage.json");
const TYPES = ["hero", "categories", "offers", "featured", "products", "promotions", "affordable", "about", "testimonials", "contact"];
const sectionIds = new Set();
for (const s of home?.sections ?? []) {
  if (!TYPES.includes(s.type)) errors.push(`homepage.json: section "${s.id}" has unknown type "${s.type}"`);
  if (sectionIds.has(s.id)) errors.push(`homepage.json: duplicate section id "${s.id}"`);
  sectionIds.add(s.id);
  for (const f of s.cards ?? []) if (!publicFile(f.image)) errors.push(`homepage.json: featured card "${f.title}" image not found: ${f.image}`);
  if (s.source?.category && !categorySlugs.has(s.source.category)) errors.push(`homepage.json: section "${s.id}" uses unknown category "${s.source.category}"`);
}

// ---------- promotions.json / announcements / navigation / appearance ----------
const promos = load("promotions.json");
const date = /^\d{4}-\d{2}-\d{2}$/;
for (const p of promos?.promotions ?? []) {
  const at = `promotions.json: "${p.title}"`;
  if (p.discount != null && !(p.discount > 0 && p.discount < 100)) errors.push(`${at}: discount must be between 1 and 99`);
  if ((p.start && !date.test(p.start)) || (p.end && !date.test(p.end))) errors.push(`${at}: dates must look like 2026-12-31`);
  if (p.start && p.end && p.end < p.start) errors.push(`${at}: end date is before the start date`);
  if (p.image && !publicFile(p.image)) errors.push(`${at}: image not found: ${p.image}`);
  for (const c of p.target?.categories ?? []) if (!categorySlugs.has(c)) errors.push(`${at}: unknown category "${c}"`);
}
const ann = load("announcements.json");
for (const m of ann?.messages ?? []) {
  if ((m.start && !date.test(m.start)) || (m.end && !date.test(m.end))) errors.push(`announcements.json: "${m.text}" dates must look like 2026-12-31`);
}
load("navigation.json");
load("appearance.json");

// ---------- products.json ----------
const data = load("products.json");
const products = data?.products ?? [];
const ids = new Set();
const slugs = new Set();
let demo = 0;
products.forEach((p, i) => {
  const at = `products.json: ${p.id || `product #${i + 1}`}`;
  if (!p.id || !/^[A-Z0-9-]+$/.test(p.id)) errors.push(`${at}: id must be CAPITALS, digits and dashes (e.g. KC-SLK-012)`);
  if (!p.slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug)) errors.push(`${at}: slug must be lowercase-words-with-dashes`);
  if (ids.has(p.id)) errors.push(`${at}: duplicate id`);
  if (slugs.has(p.slug)) errors.push(`${at}: duplicate slug ${p.slug}`);
  ids.add(p.id);
  slugs.add(p.slug);
  if (!p.name) errors.push(`${at}: name is required`);
  if (!categorySlugs.has(p.category)) errors.push(`${at}: unknown category "${p.category}" (use one of: ${[...categorySlugs].join(", ")})`);
  if (typeof p.price !== "number" || p.price < 0) errors.push(`${at}: price must be a number in rupees, e.g. 2499`);
  if (p.originalPrice != null && typeof p.originalPrice !== "number") errors.push(`${at}: originalPrice must be a number or null`);
  if (!["in_stock", "limited", "out_of_stock"].includes(p.availability)) errors.push(`${at}: availability must be in_stock, limited or out_of_stock`);
  if (!Array.isArray(p.images) || p.images.length === 0) errors.push(`${at}: add at least one image`);
  for (const img of p.images ?? []) if (!publicFile(img)) errors.push(`${at}: image not found in public/: ${img}`);
  if (p.isDemo) demo++;
});
if (demo) reminders.push(`products.json: ${demo} of ${products.length} products are demo items (isDemo: true) – replace them with real products before launch`);

// ---------- report ----------
console.log(`Checked content/: ${products.length} products, ${categorySlugs.size} categories, ${cols?.collections?.length ?? 0} collections.`);
for (const r of reminders) console.log(`  • ${r}`);
if (errors.length) {
  console.log(`\n✗ ${errors.length} problem(s):`);
  for (const e of errors) console.log(`  - ${e}`);
  process.exit(1);
}
console.log("\n✓ No problems found.");
