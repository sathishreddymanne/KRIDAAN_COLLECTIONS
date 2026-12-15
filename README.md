# KRIDAAN Collections – Customer Website (Phase 1)

A premium, mobile-first catalogue website for **KRIDAAN Collections** – sarees, handlooms, dress materials, women's and kids fashion.
Customers browse, save favourites to a wishlist and enquire on **WhatsApp**. There are no online payments, no customer accounts and no database.

> The admin website edits this storefront's `content/*.json` and `public/images/…` files. In live mode, each save commits to GitHub and Vercel rebuilds the storefront. Product drafts are intentionally excluded from the customer website until you publish them from **Bulk upload**. Check **Preview & publish** in the admin for deployment status if a save does not appear.

---

## Quick start

Requires **Node.js 20+** (tested with Node 22).

```powershell
npm install
npm run dev          # http://localhost:3000 (development)
```

Production build (what Vercel runs):

```powershell
npm run build
npm start            # http://localhost:3000
```

Other scripts:

| Script | What it does |
| --- | --- |
| `npm run check:content` | Checks `content/*.json` for mistakes and lists details still to fill |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generates route types and runs TypeScript |
| `npm run seed:demo` | **Regenerates demo products + demo images.** Overwrites `content/products.json` – never run once real products exist. |

## Configuration

Copy `.env.example` to `.env.local` (and add the same variables in Vercel → Project → Settings → Environment Variables):

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | **WHATSAPP_NUMBER** for all enquiry buttons. Country code + number, digits only, e.g. `919876543210`. |
| `NEXT_PUBLIC_SITE_URL` | Public site URL, e.g. `https://kridaancollections.com` (canonical URLs, sitemap, share links). |

The WhatsApp number can alternatively be set in `content/site.json` → `contact.whatsappNumber` (the env var wins).
While no number is configured, WhatsApp opens with the message ready and lets the customer choose the chat.

### Business details still to provide (placeholders)

Edit `content/site.json` – every empty value shows as “To be updated” on the site and appears automatically once filled:

- `contact`: `phone`, `email` (WhatsApp is already set)
- `address`: `line1`, `line2`, `area`, `city`, `state`, `pincode`, `mapUrl`
- `businessHours`
- `social`: `instagram`, `facebook`, `youtube`

**Full instructions for every content file: [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md).**
Run `npm run check:content` after editing.

## Project structure

```
content/                    ← ALL editable data (the future admin portal commits here)
  products.json             ← product catalogue (validated on load)
  categories.json           ← 8 categories, grouped into Sarees / Apparel
  collections.json          ← collection rules, homepage hero slides & featured collections
  site.json                 ← brand, contact, address, hours, social (placeholders)
  schema/                   ← JSON Schemas for all 4 files (editor autocomplete / admin validation)
docs/CONTENT-GUIDE.md       ← how to edit every content file
public/images/
  products/<product-id>/1.webp …  ← product images (one folder per product ID)
  banners/                  ← hero, collection and about artwork
  placeholder-product.webp  ← shown automatically for missing / broken images
src/
  app/                      ← routes (pages)
  components/
    layout/                 ← header, mobile menu, bottom nav, footer, logo, search
    home/                   ← homepage sections
    product/                ← product card, gallery, wishlist button, actions
    catalog/                ← search / filter / sort browser
    wishlist/               ← wishlist page view
    ui/                     ← shared UI (headings, breadcrumbs, WhatsApp button, toaster)
  config/site.ts            ← WHATSAPP_NUMBER, SITE_URL, navigation
  lib/
    catalog.ts              ← the ONLY place that reads content/*.json (validation, queries)
    filters.ts              ← search / filter / sort logic
    whatsapp.ts             ← Click-to-Chat URL + message builders
    wishlist.ts             ← localStorage wishlist store
    format.ts, toast.ts
  types/catalog.ts          ← Product / Category / Collection types
scripts/
  demo/                     ← demo data + illustrated image generator (Phase 1 only)
  make-placeholder.mjs
```

## Routes

| Route | Page |
| --- | --- |
| `/` | Homepage (all 14 sections) |
| `/shop` | All products – search, category, price, stock filters, sort |
| `/search?q=` | Search page |
| `/category/[slug]` | 8 category pages (silk, cotton, handloom, designer, traditional sarees, dress materials, women, kids) |
| `/collections/[slug]` | new-arrivals, trending, best-sellers, affordable (≤ ₹1,999), sarees |
| `/product/[slug]` | Product details |
| `/wishlist` | Wishlist + WhatsApp enquiry for all items |
| `/about`, `/contact` | About and Contact / WhatsApp |
| `/sitemap.xml`, `/robots.txt`, `/opengraph-image` | SEO |

## Product data

Each product in `content/products.json`:

```json
{
  "id": "KC-SLK-001",              // stable ID – never change (wishlists store it)
  "slug": "kanchipuram-pure-silk-saree-maroon-and-green-temple-border",
  "name": "Kanchipuram Pure Silk Saree – Maroon & Green Temple Border",
  "category": "silk-sarees",
  "price": 8499,
  "originalPrice": 10999,          // optional (null) – shown struck through
  "description": "…",
  "images": ["/images/products/kc-slk-001/1.webp", "…"],
  "availability": "in_stock",      // in_stock | limited | out_of_stock
  "isNewArrival": false,
  "isTrending": true,
  "isBestSeller": true,
  "isFeatured": true,
  "details": { "fabric": "…", "length": "…", "occasion": "…", "care": "…" },
  "tags": [],
  "isDemo": true,                  // all Phase 1 products are demo data
  "createdAt": "2026-10-02",
  "updatedAt": "2026-12-08"
}
```

Invalid entries (missing ID/name, unknown category, bad price, duplicates) are skipped with a build-log warning instead of breaking the site.
Missing images fall back to the branded placeholder.

### Why this works with the future GitHub-based admin portal

- Data lives in plain JSON files with a JSON Schema – the admin portal only needs to commit changes to `content/*.json` and image files to `public/images/products/<id>/`.
- Every page is statically generated from that data, so a commit → Vercel rebuild publishes the update. No frontend changes are needed.
- Wishlists reference stable product IDs, so price/name edits show up instantly and deleted products are handled gracefully.

## Demo content

All 42 products are **demo data** (`"isDemo": true`) with realistic names and prices.
The product photos are original illustrated fabric artwork generated locally by `scripts/demo/` and saved as optimised WebP (no external image links).
Replace them with real photographs (ideally 4:5 portrait, ≥ 1000 px wide) when available.

## Deployment (Vercel)

1. Push this folder to a GitHub repository.
2. Import it in Vercel (framework auto-detected as Next.js).
3. Add `NEXT_PUBLIC_WHATSAPP_NUMBER` and `NEXT_PUBLIC_SITE_URL`.
4. Deploy.
