// DEMO CONTENT SEEDER (Phase 1)
// ---------------------------------------------------------------------------
// Generates:
//   content/products.json            – demo catalogue (every item has isDemo: true)
//   public/images/products/<id>/*.webp – illustrated demo product imagery
//   public/images/banners/*.webp      – hero / collection / about artwork
//
// Run:  npm run seed:demo
//
// Once real products exist (managed by the future admin portal), DO NOT run
// this again: it overwrites content/products.json. Real data lives in that file.
// ---------------------------------------------------------------------------
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { foldedSaree, drapedSaree, fabricDetail, garment, dressMaterial, sareeStack } from "./art.mjs";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const BANNER_IMG = path.join(ROOT, "public", "images", "banners");

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

// Shared detail templates -----------------------------------------------------
const SAREE_LEN = "5.5 m saree + 0.8 m unstitched blouse piece";
const CARE_SILK = "Dry clean only. Store folded in a muslin cloth.";
const CARE_COTTON = "Gentle hand wash in cold water. Dry in shade.";

// kind: fold | dress | kurti | anarkali | lehenga | frock | kidskurta
// art: palette + weave spec used only for generating demo images
const P = [
  // ---------------- Silk sarees ----------------
  { id: "KC-SLK-001", name: "Kanchipuram Pure Silk Saree – Maroon & Green Temple Border", category: "silk-sarees", price: 8499, originalPrice: 10999, trending: true, best: true, featured: true, created: "2026-10-02",
    description: "A heirloom-style Kanchipuram silk woven in deep maroon with delicate gold buttas, finished with a bottle-green temple border and a richly striped zari pallu. A timeless choice for weddings and festive mornings.",
    details: { fabric: "Pure silk with zari", length: SAREE_LEN, occasion: "Wedding, festive", care: CARE_SILK },
    art: { kind: "saree", body: "#6E0E1E", border: "#1E4D3A", pallu: "#1E4D3A", motif: "butta", borderStyle: "temple", fabric: "silk", accent: "bangles", bg: "#F3E9DA" } },
  { id: "KC-SLK-002", name: "Soft Silk Saree – Peacock Blue with Zari Buttas", category: "silk-sarees", price: 3299, originalPrice: 6599, isNew: true, trending: true, created: "2026-11-28",
    description: "Lightweight soft silk in a luminous peacock blue, scattered with gold zari buttas and a contrast magenta mango border. Easy to drape and comfortable all day.",
    details: { fabric: "Soft silk", length: SAREE_LEN, occasion: "Festive, family functions", care: CARE_SILK },
    art: { kind: "saree", body: "#0F5C6E", border: "#7A1032", pallu: "#7A1032", motif: "butta", borderStyle: "mango", fabric: "silk", accent: "marigold", bg: "#EFE6DA" } },
  { id: "KC-SLK-003", name: "Banarasi Silk Saree – Emerald Green Floral Jaal", category: "silk-sarees", price: 6999, originalPrice: 8999, best: true, created: "2026-09-14",
    description: "Classic Banarasi weaving with an all-over floral jaal in antique gold on emerald green silk. The vine border and heavy pallu give it a regal finish.",
    details: { fabric: "Banarasi silk", length: SAREE_LEN, occasion: "Wedding, reception", care: CARE_SILK },
    art: { kind: "saree", body: "#0E5132", border: "#5C0F24", pallu: "#5C0F24", motif: "floral", motifScale: 0.7, borderStyle: "vine", fabric: "silk", accent: "jasmine", bg: "#F2EBDD" } },
  { id: "KC-SLK-004", name: "Mysore Crepe Silk Saree – Rani Pink", category: "silk-sarees", price: 4599, isNew: true, created: "2026-11-30",
    description: "Fluid Mysore crepe silk in a vibrant rani pink with a soft natural sheen, edged with a slim gold rudraksha border. Elegant in its simplicity.",
    details: { fabric: "Crepe silk", length: SAREE_LEN, occasion: "Festive, office celebrations", care: CARE_SILK },
    art: { kind: "saree", body: "#C2185B", border: "#7E0D3E", pallu: "#7E0D3E", motif: "plain", borderStyle: "rudraksha", fabric: "silk", accent: "none", bg: "#F5EDE4" } },
  { id: "KC-SLK-005", name: "Kanchi Bridal Silk Saree – Deep Red Zari Checks", category: "silk-sarees", price: 12999, originalPrice: 15499, featured: true, availability: "limited", created: "2026-10-20",
    description: "A bridal Kanchi silk in auspicious deep red with fine gold zari checks, a broad temple border and a grand pallu. Crafted for the most special day.",
    details: { fabric: "Pure silk with heavy zari", length: SAREE_LEN, occasion: "Bridal, muhurtham", care: CARE_SILK },
    art: { kind: "saree", body: "#A3121F", border: "#4A0810", pallu: "#4A0810", motif: "checks", borderStyle: "temple", fabric: "silk", accent: "jasmine", bg: "#F3E7D6" } },
  { id: "KC-SLK-006", name: "Art Silk Saree – Mustard Yellow with Magenta Border", category: "silk-sarees", price: 1899, originalPrice: 3799, trending: true, created: "2026-11-05",
    description: "Budget-friendly art silk with the look of a classic silk – mustard yellow body, tiny magenta dots and a bold zigzag zari border.",
    details: { fabric: "Art silk", length: SAREE_LEN, occasion: "Festive, gifting", care: CARE_SILK },
    art: { kind: "saree", body: "#D9A21B", border: "#A0154F", pallu: "#A0154F", motif: "dots", motifColor: "#A0154F", motifColor2: "#7A1032", borderStyle: "zigzag", fabric: "silk", accent: "marigold", bg: "#F1E8DC" } },

  // ---------------- Cotton sarees ----------------
  { id: "KC-CTN-001", name: "Chettinad Cotton Saree – Mustard Checks", category: "cotton-sarees", price: 1299, originalPrice: 2199, best: true, created: "2026-08-22",
    description: "Breathable Chettinad cotton with bold checks in mustard, black and red, finished with a contrast checked border. A perfect everyday classic.",
    details: { fabric: "Pure cotton", length: SAREE_LEN, occasion: "Daily wear, office", care: CARE_COTTON },
    art: { kind: "saree", body: "#C98E12", border: "#7A1515", pallu: "#7A1515", motif: "checks", motifColor: "#2A1A12", motifColor2: "#B71C1C", borderStyle: "checks", fabric: "cotton", zari: "#F1D8A0", accent: "none", bg: "#EEE6D8" } },
  { id: "KC-CTN-002", name: "Mangalagiri Cotton Saree – Indigo with Nizam Border", category: "cotton-sarees", price: 1499, isNew: true, created: "2026-12-01",
    description: "Crisp Mangalagiri cotton in deep indigo with fine woven stripes and the signature Nizam zari border. Light, structured and graceful.",
    details: { fabric: "Mangalagiri cotton", length: SAREE_LEN, occasion: "Office, casual", care: CARE_COTTON },
    art: { kind: "saree", body: "#1F3A6B", border: "#132644", pallu: "#132644", motif: "stripes", motifColor: "#2C4F8C", motifColor2: "#D4AF5A", borderStyle: "zigzag", fabric: "cotton", accent: "jasmine", bg: "#F1EBE1" } },
  { id: "KC-CTN-003", name: "Bengal Tant Cotton Saree – Off-White & Red", category: "cotton-sarees", price: 999, originalPrice: 1999, trending: true, created: "2026-10-30",
    description: "Featherlight Bengal tant in off-white with tiny red buttas and a classic red vine border – airy, festive and timeless.",
    details: { fabric: "Tant cotton", length: SAREE_LEN, occasion: "Festive, daily wear", care: CARE_COTTON },
    art: { kind: "saree", body: "#F3ECDD", border: "#B71C1C", pallu: "#B71C1C", motif: "butta", motifColor: "#B71C1C", motifColor2: "#E2A23B", borderStyle: "vine", fabric: "cotton", zari: "#F4E3B5", accent: "marigold", bg: "#E9DFD0" } },
  { id: "KC-CTN-004", name: "Kota Doria Cotton Saree – Mint Green Leheriya", category: "cotton-sarees", price: 1149, isNew: true, created: "2026-11-25",
    description: "Sheer Kota doria cotton in fresh mint with soft leheriya waves in ivory and rose. Breezy and elegant for summer days.",
    details: { fabric: "Kota doria cotton", length: SAREE_LEN, occasion: "Casual, summer events", care: CARE_COTTON },
    art: { kind: "saree", body: "#8CCDB4", border: "#2F7A61", pallu: "#2F7A61", motif: "leheriya", motifColor: "#F6F1E7", motifColor2: "#E58FA5", borderStyle: "plain", fabric: "cotton", accent: "none", bg: "#F2ECE2" } },
  { id: "KC-CTN-005", name: "Printed Cotton Saree – Coral Bandhani", category: "cotton-sarees", price: 749, originalPrice: 999, best: true, created: "2026-09-02",
    description: "A cheerful coral cotton saree with bandhani-style dot clusters and a contrast maroon border. Soft, easy-care and great value.",
    details: { fabric: "Printed cotton", length: SAREE_LEN, occasion: "Daily wear", care: CARE_COTTON },
    art: { kind: "saree", body: "#E8664F", border: "#6E1A1A", pallu: "#6E1A1A", motif: "bandhani", motifColor: "#FFF4E6", motifColor2: "#F6C343", borderStyle: "rudraksha", fabric: "cotton", zari: "#F6D58E", accent: "none", bg: "#F0E7DA" } },

  // ---------------- Handloom sarees ----------------
  { id: "KC-HDL-001", name: "Pochampally Ikat Handloom Saree – Wine & Ivory", category: "handloom-sarees", price: 3899, originalPrice: 4599, trending: true, featured: true, created: "2026-10-11",
    description: "Hand-woven Pochampally ikat with crisp diamond motifs in ivory on a rich wine base. Each piece carries the gentle irregularities of the loom.",
    details: { fabric: "Handloom silk-cotton ikat", length: SAREE_LEN, occasion: "Festive, office celebrations", care: CARE_SILK },
    art: { kind: "saree", body: "#6A1B3A", border: "#2A0B18", pallu: "#2A0B18", motif: "ikat", motifColor: "#F3E6CF", motifColor2: "#D4AF5A", borderStyle: "zigzag", fabric: "handloom", accent: "bangles", bg: "#EFE7DC" } },
  { id: "KC-HDL-002", name: "Gadwal Handloom Saree – Turmeric with Maroon Pallu", category: "handloom-sarees", price: 5499, best: true, created: "2026-09-18",
    description: "A traditional Gadwal with a cotton body in turmeric yellow, interlocked silk temple border and a contrast maroon pallu. Pure tradition, woven by hand.",
    details: { fabric: "Cotton body, silk border", length: SAREE_LEN, occasion: "Pooja, festive", care: CARE_SILK },
    art: { kind: "saree", body: "#E0A526", border: "#6E0E1E", pallu: "#6E0E1E", motif: "dots", motifColor: "#6E0E1E", motifColor2: "#B8862B", borderStyle: "temple", fabric: "handloom", accent: "marigold", bg: "#F2EADF" } },
  { id: "KC-HDL-003", name: "Narayanpet Handloom Saree – Forest Green Checks", category: "handloom-sarees", price: 1999, isNew: true, created: "2026-11-21",
    description: "Narayanpet handloom in forest green with small woven checks and a red temple border – sturdy, comfortable and full of character.",
    details: { fabric: "Handloom cotton", length: SAREE_LEN, occasion: "Daily wear, office", care: CARE_COTTON },
    art: { kind: "saree", body: "#2E5E3A", border: "#9E1B1B", pallu: "#9E1B1B", motif: "checks", motifColor: "#1E4027", motifColor2: "#D4AF5A", borderStyle: "temple", fabric: "handloom", accent: "none", bg: "#EEE8DD" } },
  { id: "KC-HDL-004", name: "Uppada Jamdani Handloom Saree – Lavender Mist", category: "handloom-sarees", price: 6499, originalPrice: 7499, isNew: true, trending: true, created: "2026-12-03",
    description: "Featherlight Uppada silk with jamdani-woven gold florals on a dreamy lavender base. An effortless statement for day events.",
    details: { fabric: "Uppada silk (jamdani)", length: SAREE_LEN, occasion: "Reception, day weddings", care: CARE_SILK },
    art: { kind: "saree", body: "#A98BC2", border: "#4E2F6B", pallu: "#4E2F6B", motif: "floral", motifScale: 0.6, borderStyle: "vine", fabric: "silk", accent: "jasmine", bg: "#F3EDE6" } },
  { id: "KC-HDL-005", name: "Venkatagiri Handloom Saree – Cream & Gold", category: "handloom-sarees", price: 2799, originalPrice: 4699, created: "2026-08-10",
    description: "Fine Venkatagiri cotton in soft cream with gold buttas and a gleaming temple border. Understated, airy and elegant.",
    details: { fabric: "Venkatagiri cotton with zari", length: SAREE_LEN, occasion: "Festive, pooja", care: CARE_COTTON },
    art: { kind: "saree", body: "#EFE3C8", border: "#B0893A", pallu: "#B0893A", motif: "butta", motifColor: "#C49A3E", motifColor2: "#8E6A23", borderStyle: "temple", fabric: "handloom", zari: "#F7E7B4", accent: "bangles", bg: "#E8DECF" } },

  // ---------------- Designer sarees ----------------
  { id: "KC-DSG-001", name: "Designer Georgette Saree – Wine Sequin Work", category: "designer-sarees", price: 3499, originalPrice: 5899, trending: true, featured: true, created: "2026-11-08",
    description: "Flowing georgette in deep wine, scattered with hand-finished sequins that catch the light beautifully. Ready for sangeet and evening parties.",
    details: { fabric: "Georgette with sequin work", length: SAREE_LEN, occasion: "Party, sangeet", care: "Dry clean only." },
    art: { kind: "saree", body: "#5C1030", border: "#3A0A1F", pallu: "#3A0A1F", motif: "sequins", motifColor: "#E7C77A", borderStyle: "plain", fabric: "designer", accent: "none", bg: "#EFE6E0" } },
  { id: "KC-DSG-002", name: "Organza Designer Saree – Blush Pink Floral", category: "designer-sarees", price: 2999, originalPrice: 5999, isNew: true, best: true, created: "2026-11-27",
    description: "Sheer organza in blush pink printed with soft painterly florals and a delicate vine border – modern, romantic and lightweight.",
    details: { fabric: "Organza", length: SAREE_LEN, occasion: "Engagement, day functions", care: "Dry clean only." },
    art: { kind: "saree", body: "#F2C4C8", border: "#C2577A", pallu: "#C2577A", motif: "floral", motifColor: "#D96C8D", motifColor2: "#7FA37A", motifScale: 0.8, borderStyle: "vine", fabric: "designer", zari: "#F5E1B8", accent: "jasmine", bg: "#F4EEE8" } },
  { id: "KC-DSG-003", name: "Chiffon Designer Saree – Midnight Navy Shimmer", category: "designer-sarees", price: 2499, isNew: true, created: "2026-12-04",
    description: "Midnight navy chiffon with an all-over silver shimmer and a beaded border. Effortlessly glamorous for cocktail evenings.",
    details: { fabric: "Chiffon with shimmer", length: SAREE_LEN, occasion: "Cocktail, party", care: "Dry clean only." },
    art: { kind: "saree", body: "#1B2240", border: "#0E1328", pallu: "#0E1328", motif: "sequins", motifColor: "#D9DDE8", zari: "#C9CED9", borderStyle: "rudraksha", fabric: "designer", accent: "none", bg: "#ECE8E4" } },
  { id: "KC-DSG-004", name: "Ready-to-Wear Pre-Draped Saree – Sage Green", category: "designer-sarees", price: 3899, originalPrice: 4599, created: "2026-10-05",
    description: "A pre-pleated, ready-to-wear saree in sage green with fine stripes and a gold zigzag border. Drapes in under a minute.",
    details: { fabric: "Satin georgette", length: "Pre-draped, free size with stitched pleats", occasion: "Party, office events", care: "Dry clean only." },
    art: { kind: "saree", body: "#8FA77C", border: "#4F6B3E", pallu: "#4F6B3E", motif: "stripes", motifColor: "#A9BD98", motifColor2: "#D4AF5A", borderStyle: "zigzag", fabric: "designer", accent: "bangles", bg: "#F1EDE5" } },
  { id: "KC-DSG-005", name: "Party Wear Net Saree – Champagne Gold", category: "designer-sarees", price: 4299, originalPrice: 5499, trending: true, availability: "limited", created: "2026-11-12",
    description: "Champagne net saree with gold sequin sprays and a paisley-embroidered border – a radiant pick for receptions.",
    details: { fabric: "Net with sequin embroidery", length: SAREE_LEN, occasion: "Reception, party", care: "Dry clean only." },
    art: { kind: "saree", body: "#D8C29B", border: "#8A6A35", pallu: "#8A6A35", motif: "sequins", motifColor: "#B08A43", borderStyle: "mango", fabric: "designer", accent: "jasmine", bg: "#EEE7DE" } },

  // ---------------- Traditional sarees ----------------
  { id: "KC-TRD-001", name: "Paithani Silk Saree – Purple with Peacock Green Pallu", category: "traditional-sarees", price: 9999, originalPrice: 11999, featured: true, created: "2026-09-25",
    description: "A Maharashtrian Paithani in royal purple with gold buttas, a temple border and a contrast peacock-green pallu woven with zari.",
    details: { fabric: "Pure silk with zari", length: SAREE_LEN, occasion: "Wedding, festive", care: CARE_SILK },
    art: { kind: "saree", body: "#4B1E6B", border: "#1C6B4A", pallu: "#1C6B4A", motif: "butta", borderStyle: "temple", fabric: "silk", accent: "marigold", bg: "#F2EADF" } },
  { id: "KC-TRD-002", name: "Kerala Kasavu Saree – Ivory & Gold", category: "traditional-sarees", price: 1799, originalPrice: 2999, best: true, created: "2026-08-15",
    description: "The iconic Kerala kasavu in natural ivory cotton with a shimmering gold border – serene, classic and perfect for Onam and temple visits.",
    details: { fabric: "Cotton with kasavu zari", length: SAREE_LEN, occasion: "Onam, pooja, temple", care: CARE_COTTON },
    art: { kind: "saree", body: "#F4EBD6", border: "#C9A24B", pallu: "#C9A24B", motif: "plain", borderStyle: "plain", fabric: "cotton", zari: "#E9C873", accent: "jasmine", bg: "#E6DBC9" } },
  { id: "KC-TRD-003", name: "Bandhani Gharchola Saree – Red & Green", category: "traditional-sarees", price: 3299, created: "2026-10-17",
    description: "A Gujarati gharchola in auspicious red with fine bandhani dots and a deep green border – a cherished choice for ceremonies.",
    details: { fabric: "Gaji silk with bandhani", length: SAREE_LEN, occasion: "Wedding rituals, festive", care: CARE_SILK },
    art: { kind: "saree", body: "#B3121E", border: "#0E5E3A", pallu: "#0E5E3A", motif: "bandhani", motifColor: "#FBE7B5", motifColor2: "#F6C343", borderStyle: "checks", fabric: "silk", accent: "bangles", bg: "#F1E8DC" } },
  { id: "KC-TRD-004", name: "Sambalpuri Ikat Saree – Black & Red", category: "traditional-sarees", price: 4199, originalPrice: 8399, trending: true, created: "2026-11-15",
    description: "Odisha's famous Sambalpuri ikat in striking black with red and white tie-dyed motifs and a temple border. Bold, artistic and rooted in craft.",
    details: { fabric: "Sambalpuri cotton ikat", length: SAREE_LEN, occasion: "Festive, cultural events", care: CARE_COTTON },
    art: { kind: "saree", body: "#1E1A1A", border: "#A3121F", pallu: "#A3121F", motif: "ikat", motifColor: "#C4252F", motifColor2: "#F3E6CF", borderStyle: "temple", fabric: "handloom", zari: "#F3E6CF", accent: "none", bg: "#EEE7DD" } },
  { id: "KC-TRD-005", name: "Ilkal Saree – Indigo with Maroon Tope Teni Pallu", category: "traditional-sarees", price: 2299, isNew: true, created: "2026-11-29",
    description: "A Karnataka Ilkal saree in indigo cotton with a maroon silk border and the traditional tope teni pallu – sturdy and graceful.",
    details: { fabric: "Cotton body, silk border", length: SAREE_LEN, occasion: "Pooja, daily wear", care: CARE_COTTON },
    art: { kind: "saree", body: "#2F4F7A", border: "#7B1E2B", pallu: "#7B1E2B", motif: "stripes", motifColor: "#3C5F8F", motifColor2: "#C9A24B", borderStyle: "rudraksha", fabric: "handloom", accent: "marigold", bg: "#F0E8DD" } },

  // ---------------- Dress materials ----------------
  { id: "KC-DRM-001", name: "Cotton Unstitched Suit Set – Indigo Block Print", category: "dress-materials", price: 1199, originalPrice: 1999, best: true, created: "2026-09-08",
    description: "Hand block-printed indigo cotton top fabric with a plain cotton bottom and a matching printed dupatta. Stitch it your way.",
    details: { fabric: "Cotton (top & bottom), cotton dupatta", length: "Top 2.5 m · Bottom 2.5 m · Dupatta 2.25 m", occasion: "Daily wear, office", care: CARE_COTTON },
    art: { kind: "dress", body: "#2B4C7E", border: "#1A3157", dupatta: "#3A5F95", bottom: "#F1EAD8", motif: "butta", motifColor: "#F4EFE6", motifColor2: "#E0A526", borderStyle: "temple", fabric: "cotton", accent: "none", bg: "#EFE8DE" } },
  { id: "KC-DRM-002", name: "Chanderi Silk Dress Material – Peach & Gold", category: "dress-materials", price: 2199, originalPrice: 2699, isNew: true, trending: true, created: "2026-11-26",
    description: "Lustrous Chanderi silk-cotton in soft peach with gold buttas, paired with an ivory bottom and a coral dupatta with zari border.",
    details: { fabric: "Chanderi silk-cotton", length: "Top 2.5 m · Bottom 2.5 m · Dupatta 2.25 m", occasion: "Festive, family functions", care: CARE_SILK },
    art: { kind: "dress", body: "#F3B49A", border: "#C76B4F", dupatta: "#E8907A", bottom: "#F3EEE4", motif: "butta", borderStyle: "vine", fabric: "silk", accent: "jasmine", bg: "#F3ECE4" } },
  { id: "KC-DRM-003", name: "Banarasi Jacquard Dress Material – Royal Blue", category: "dress-materials", price: 2899, featured: true, created: "2026-10-09",
    description: "A royal blue Banarasi jacquard top fabric woven with gold florals, a mustard silk bottom and a coordinated dupatta.",
    details: { fabric: "Banarasi jacquard", length: "Top 2.5 m · Bottom 2.5 m · Dupatta 2.25 m", occasion: "Wedding guest, festive", care: CARE_SILK },
    art: { kind: "dress", body: "#1D3E8A", border: "#122859", dupatta: "#284FA6", bottom: "#C9A24B", motif: "floral", motifScale: 0.6, dupattaMotif: "butta", borderStyle: "temple", fabric: "silk", accent: "bangles", bg: "#EFE8DE" } },
  { id: "KC-DRM-004", name: "Lawn Cotton Dress Material – Lemon Floral", category: "dress-materials", price: 899, originalPrice: 1199, isNew: true, created: "2026-12-02",
    description: "Soft lawn cotton in sunny lemon with a fresh floral print, a plain ivory bottom and a light pink dupatta. Summer-ready comfort.",
    details: { fabric: "Lawn cotton", length: "Top 2.5 m · Bottom 2.5 m · Dupatta 2.25 m", occasion: "Casual, daily wear", care: CARE_COTTON },
    art: { kind: "dress", body: "#F2DE6E", border: "#C9A227", dupatta: "#E9C3D1", bottom: "#F7F3E3", motif: "floral", motifColor: "#E07A95", motifColor2: "#6E9E5A", motifScale: 0.6, dupattaMotif: "dots", borderStyle: "vine", fabric: "cotton", zari: "#FFFFFF", accent: "none", bg: "#EEE9E0" } },
  { id: "KC-DRM-005", name: "Pashmina Blend Winter Suit – Maroon Kani", category: "dress-materials", price: 3499, originalPrice: 3999, trending: true, availability: "out_of_stock", created: "2026-10-28",
    description: "A warm pashmina-blend suit set in maroon with kani-style paisley weaving, a charcoal bottom and a matching woven shawl-dupatta.",
    details: { fabric: "Pashmina blend", length: "Top 2.5 m · Bottom 2.5 m · Dupatta 2.25 m", occasion: "Winter festive", care: "Dry clean only." },
    art: { kind: "dress", body: "#6B1528", border: "#3B0A15", dupatta: "#7D1D33", bottom: "#2B1B1E", motif: "kani", motifColor: "#D9A84E", motifColor2: "#2E6B5A", dupattaMotif: "paisley", borderStyle: "mango", fabric: "handloom", accent: "none", bg: "#EEE6DC" } },

  // ---------------- Women's fashion ----------------
  { id: "KC-WMN-001", name: "Rayon Printed Kurti – Teal Floral", category: "womens-fashion", price: 699, originalPrice: 1199, best: true, created: "2026-09-12",
    description: "A comfortable straight-cut rayon kurti in teal with a cheerful yellow floral print and contrast cuffs. Easy everyday style.",
    details: { fabric: "Rayon", length: "Knee length · Sizes S–XXL", occasion: "Daily wear, college, office", care: CARE_COTTON },
    art: { kind: "kurti", body: "#1F6F6B", border: "#7A1032", motif: "floral", motifColor: "#F2C14E", motifColor2: "#E35D6A", motifScale: 0.55, borderStyle: "temple", fabric: "cotton", accent: "none", bg: "#F1EBE3" } },
  { id: "KC-WMN-002", name: "Anarkali Kurta – Maroon with Gold Yoke", category: "womens-fashion", price: 1899, originalPrice: 2499, trending: true, featured: true, created: "2026-11-02",
    description: "A flared Anarkali in deep maroon with a gold-embellished yoke, zari waistband and a woven hem border. Festive elegance made easy.",
    details: { fabric: "Silk blend", length: "Floor length · Sizes S–XXL", occasion: "Festive, wedding guest", care: "Dry clean recommended." },
    art: { kind: "anarkali", body: "#6E0E1E", border: "#3E0710", motif: "butta", motifScale: 0.8, borderStyle: "temple", fabric: "silk", accent: "none", bg: "#F2EAE0" } },
  { id: "KC-WMN-003", name: "Cotton Straight Kurta – Mustard Block Print", category: "womens-fashion", price: 849, isNew: true, created: "2026-11-24",
    description: "Pure cotton straight kurta in mustard with traditional block-printed motifs and a maroon border. Breathable and smart.",
    details: { fabric: "Cotton", length: "Calf length · Sizes S–XXL", occasion: "Office, casual", care: CARE_COTTON },
    art: { kind: "kurti", body: "#D9A21B", border: "#6E0E1E", motif: "paisley", motifColor: "#7A1F1F", motifColor2: "#F6E3B4", motifScale: 0.7, borderStyle: "rudraksha", fabric: "cotton", accent: "none", bg: "#EFE9E1" } },
  { id: "KC-WMN-004", name: "Festive Lehenga Choli – Rani Pink", category: "womens-fashion", price: 5999, originalPrice: 7499, trending: true, created: "2026-10-24",
    description: "A twirl-worthy rani pink lehenga with gold buttas and a broad temple border, paired with a matching blouse. Dupatta included.",
    details: { fabric: "Art silk", length: "Semi-stitched lehenga · Unstitched blouse · Dupatta", occasion: "Wedding, sangeet", care: "Dry clean only." },
    art: { kind: "lehenga", body: "#C2185B", border: "#5A0A2E", motif: "butta", borderStyle: "temple", fabric: "silk", accent: "none", bg: "#F3ECE6" } },
  { id: "KC-WMN-005", name: "Chikankari Kurta – Powder Blue", category: "womens-fashion", price: 1499, isNew: true, created: "2026-12-05",
    description: "Lucknowi-style chikankari embroidery in white thread on a soft powder-blue cotton kurta. Delicate, cool and graceful.",
    details: { fabric: "Cotton with chikankari", length: "Calf length · Sizes S–XXL", occasion: "Day events, casual", care: CARE_COTTON },
    art: { kind: "kurti", body: "#A9C6E0", border: "#6E8FB0", motif: "chikan", motifColor: "#FFFFFF", motifColor2: "#F2F5FA", borderStyle: "vine", zari: "#FFFFFF", fabric: "cotton", accent: "none", bg: "#F0EBE4" } },
  { id: "KC-WMN-006", name: "Georgette Anarkali Gown – Bottle Green", category: "womens-fashion", price: 2799, originalPrice: 3299, availability: "out_of_stock", created: "2026-09-30",
    description: "A floor-length georgette Anarkali gown in bottle green with delicate gold sequins and a zari waistband.",
    details: { fabric: "Georgette", length: "Floor length · Sizes S–XL", occasion: "Party, reception", care: "Dry clean only." },
    art: { kind: "anarkali", body: "#14503A", border: "#0A2E21", motif: "sequins", motifColor: "#E7C77A", borderStyle: "vine", fabric: "designer", accent: "none", bg: "#F1EBE4" } },

  // ---------------- Kids fashion ----------------
  { id: "KC-KID-001", name: "Girls Pattu Pavadai – Magenta & Gold", category: "kids-fashion", price: 1299, originalPrice: 1599, best: true, created: "2026-09-20",
    description: "A traditional silk pattu pavadai (langa) for little girls in magenta with gold buttas and a broad temple border. Festival favourite.",
    details: { fabric: "Art silk", length: "Ages 1–12 years", occasion: "Festive, pooja", care: "Dry clean recommended." },
    art: { kind: "lehenga", scale: 0.86, body: "#B0105E", border: "#1E5C3A", motif: "butta", borderStyle: "temple", fabric: "silk", accent: "none", bg: "#F3ECE4" } },
  { id: "KC-KID-002", name: "Girls Party Frock – Peach Floral", category: "kids-fashion", price: 899, isNew: true, created: "2026-11-23",
    description: "A sweet peach party frock with white florals, puff sleeves and a satin bow at the waist. Soft cotton lining for comfort.",
    details: { fabric: "Cotton blend with lining", length: "Ages 1–8 years", occasion: "Birthday, party", care: CARE_COTTON },
    art: { kind: "frock", body: "#F3B49A", border: "#C2577A", motif: "floral", motifColor: "#FFFFFF", motifColor2: "#7FA37A", motifScale: 0.5, borderStyle: "temple", fabric: "cotton", zari: "#F7E3B8", accent: "none", bg: "#F2ECE5" } },
  { id: "KC-KID-003", name: "Boys Kurta Pyjama Set – Mustard Silk Blend", category: "kids-fashion", price: 999, originalPrice: 1299, trending: true, created: "2026-10-27",
    description: "A smart mustard kurta in silk blend with a maroon mandarin collar, contrast buttons and a comfortable cotton pyjama.",
    details: { fabric: "Silk blend kurta, cotton pyjama", length: "Ages 1–12 years", occasion: "Festive, weddings", care: "Gentle hand wash or dry clean." },
    art: { kind: "kidskurta", body: "#D9A21B", border: "#6E0E1E", motif: "butta", motifColor: "#C28A10", motifColor2: "#6E0E1E", borderStyle: "temple", fabric: "silk", accent: "none", bg: "#EFE9E1" } },
  { id: "KC-KID-004", name: "Girls Lehenga Choli – Sky Blue Mirror Work", category: "kids-fashion", price: 1599, isNew: true, created: "2026-12-06",
    description: "A pretty sky-blue lehenga choli with mirror-style sparkle and a pink zari border – made for twirls at every celebration.",
    details: { fabric: "Silk blend", length: "Ages 2–12 years", occasion: "Festive, party", care: "Dry clean recommended." },
    art: { kind: "lehenga", scale: 0.86, body: "#7FB3DA", border: "#C2185B", motif: "sequins", motifColor: "#FFFFFF", borderStyle: "zigzag", fabric: "designer", accent: "none", bg: "#F2ECE6" } },
  { id: "KC-KID-005", name: "Boys Festive Kurta Set – Maroon Jacquard", category: "kids-fashion", price: 1199, availability: "limited", created: "2026-11-10",
    description: "A festive maroon jacquard kurta with gold motifs, gold button placket and an ivory pyjama. Dapper and comfortable.",
    details: { fabric: "Jacquard kurta, cotton pyjama", length: "Ages 1–12 years", occasion: "Festive, weddings", care: "Dry clean recommended." },
    art: { kind: "kidskurta", body: "#6E0E1E", border: "#3E0710", bottom: "#F5EEDD", motif: "paisley", motifScale: 0.6, borderStyle: "rudraksha", fabric: "silk", accent: "none", bg: "#F0E9E0" } },
];

async function writeWebp(svg, file, width) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  let img = sharp(Buffer.from(svg), { density: 72 });
  if (width) img = img.resize({ width });
  await img.webp({ quality: 80, effort: 5 }).toFile(file);
}

function productImages(p) {
  const a = { ...p.art, seed: parseInt(p.id.replace(/\D/g, ""), 10) + p.id.charCodeAt(3) };
  if (a.kind === "saree") return [foldedSaree(a), drapedSaree(a), fabricDetail(a)];
  if (a.kind === "dress") return [dressMaterial(a), fabricDetail({ ...a, borderStyle: a.borderStyle })];
  return [garment(a), fabricDetail(a)];
}

async function main() {
  const bannersOnly = process.argv.includes("--banners-only");
  const products = [];
  for (const p of bannersOnly ? [] : P) {
    const dir = p.id.toLowerCase();
    const svgs = productImages(p);
    const images = [];
    for (let i = 0; i < svgs.length; i++) {
      const rel = `/images/products/${dir}/${i + 1}.webp`;
      await writeWebp(svgs[i], path.join(ROOT, "public", rel), 1000);
      images.push(rel);
    }
    products.push({
      id: p.id,
      slug: slugify(p.name),
      name: p.name,
      category: p.category,
      price: p.price,
      originalPrice: p.originalPrice ?? null,
      description: p.description,
      images,
      availability: p.availability ?? "in_stock",
      isNewArrival: !!p.isNew,
      isTrending: !!p.trending,
      isBestSeller: !!p.best,
      isFeatured: !!p.featured,
      details: p.details,
      tags: [],
      isDemo: true,
      createdAt: p.created,
      updatedAt: "2026-12-08",
    });
    process.stdout.write(".");
  }

  const catalogue = {
    $schema: "./schema/products.schema.json",
    version: 1,
    updatedAt: "2026-12-08T00:00:00.000Z",
    products,
  };
  if (!bannersOnly) await fs.writeFile(path.join(ROOT, "content", "products.json"), JSON.stringify(catalogue, null, 2) + "\n");

  // ---------- banners ----------
  const hero1 = { body: "#9A1428", border: "#1E4D3A", pallu: "#1E4D3A", motif: "butta", borderStyle: "temple", fabric: "silk", bg: "#3A0812", seed: 7 };
  const hero2 = { body: "#0F5C6E", border: "#7A1032", pallu: "#7A1032", motif: "floral", motifScale: 0.7, fabric: "silk", bg: "#3A0812", seed: 9 };
  const hero3 = { body: "#E0A526", border: "#6E0E1E", pallu: "#6E0E1E", motif: "dots", motifColor: "#6E0E1E", motifColor2: "#B8862B", fabric: "handloom", bg: "#3A0812", seed: 13 };
  const bannerOpts = (W, H, mobile) => ({
    transform: mobile ? `translate(${W * 0.1},0)` : `translate(${W * 0.3},0)`,
    noPallu: true,
    velvet: true,
    noAccent: true,
  });
  const banners = [
    ["hero-festive-silks", hero1],
    ["hero-new-arrivals", hero2],
    ["hero-wholesale", hero3],
  ];
  for (const [name, art] of banners) {
    await writeWebp(drapedSaree(art, 1920, 960, bannerOpts(1920, 960, false)), path.join(BANNER_IMG, `${name}.webp`));
    await writeWebp(drapedSaree(art, 900, 1200, bannerOpts(900, 1200, true)), path.join(BANNER_IMG, `${name}-mobile.webp`));
  }

  // featured collection cards (4:5)
  const coll = {
    "collection-wedding-silks": { body: "#A3121F", border: "#4A0810", pallu: "#4A0810", motif: "checks", fabric: "silk", accent: "jasmine", bg: "#F3E7D6", seed: 21 },
    "collection-handloom-heritage": { body: "#6A1B3A", border: "#2A0B18", pallu: "#E0A526", motif: "ikat", motifColor: "#F3E6CF", motifColor2: "#D4AF5A", fabric: "handloom", accent: "bangles", bg: "#EFE7DC", seed: 23 },
    "collection-everyday-cotton": { body: "#8CCDB4", border: "#2F7A61", pallu: "#2F7A61", motif: "leheriya", motifColor: "#F6F1E7", motifColor2: "#E58FA5", fabric: "cotton", accent: "marigold", bg: "#F2ECE2", seed: 25 },
  };
  for (const [name, art] of Object.entries(coll)) await writeWebp(drapedSaree(art, 800, 1000), path.join(BANNER_IMG, `${name}.webp`));

  // about + affordable banners (stacks of folded sarees)
  const stackList = [
    { body: "#6E0E1E", border: "#1E4D3A", motif: "butta", borderStyle: "temple" },
    { body: "#0F5C6E", border: "#7A1032", motif: "butta", borderStyle: "mango" },
    { body: "#E0A526", border: "#6E0E1E", motif: "dots", motifColor: "#6E0E1E", borderStyle: "temple" },
    { body: "#4B1E6B", border: "#1C6B4A", motif: "butta", borderStyle: "rudraksha" },
    { body: "#F3ECDD", border: "#B71C1C", motif: "butta", motifColor: "#B71C1C", borderStyle: "vine" },
    { body: "#0E5132", border: "#5C0F24", motif: "floral", borderStyle: "temple" },
  ];
  await writeWebp(sareeStack(stackList, 1000, 1100, "#F1E8DA", { x: 0.12, width: 0.76, y: 0.12, height: 0.78 }), path.join(BANNER_IMG, "about-stack.webp"));
  const affordableList = [
    { body: "#C98E12", border: "#7A1515", motif: "checks", motifColor: "#2A1A12", borderStyle: "checks", zari: "#F1D8A0" },
    { body: "#E8664F", border: "#6E1A1A", motif: "bandhani", motifColor: "#FFF4E6", borderStyle: "rudraksha" },
    { body: "#8CCDB4", border: "#2F7A61", motif: "leheriya", motifColor: "#F6F1E7", borderStyle: "plain" },
    { body: "#1F3A6B", border: "#132644", motif: "stripes", motifColor: "#2C4F8C", borderStyle: "zigzag" },
  ];
  await writeWebp(
    sareeStack(affordableList, 1600, 900, "#F4ECDF", { x: 0.46, width: 0.5, y: 0.14, height: 0.74 }),
    path.join(BANNER_IMG, "affordable-stack.webp"),
  );
  await writeWebp(
    sareeStack(affordableList, 900, 700, "#F4ECDF", { x: 0.1, width: 0.8, y: 0.1, height: 0.8 }),
    path.join(BANNER_IMG, "affordable-stack-mobile.webp"),
  );

  console.log(`\nSeeded ${products.length} demo products and banners.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
