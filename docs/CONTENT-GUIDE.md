# KRIDAAN Collections – Content Guide

Everything the website shows comes from **4 JSON files in `content/`** and the **images in `public/images/`**.
You never need to touch the code in `src/` to update the shop.

```
content/
  site.json           ① Business details – name, WhatsApp, phone, email, ADDRESS, hours, social links
  products.json       ② All products
  categories.json     ③ The 8 shop categories
  collections.json    ④ Automatic collections + homepage banners
  schema/             JSON Schemas for the 4 files (editor autocomplete + future admin portal)

public/images/
  brand/              logo
  products/<id>/      product photos – one folder per product ID (1.webp, 2.webp …)
  banners/            homepage hero slides + featured collection cards
  placeholder-product.webp   shown automatically when an image is missing
```

After any edit, run:

```
npm run check:content
```

It lists mistakes (wrong category, missing image, invalid number…) and the details that are still empty.

> Tip: open the files in VS Code. Each file links to its schema (`"$schema"`), so you get
> autocomplete and red underlines for mistakes while typing.

---

## ① `content/site.json` – business details

Every empty `""` value shows as **“To be updated”** on the website. Fill it in, save, and it appears
everywhere automatically (footer, Contact page, SEO). Nothing else needs to change.

```json
{
  "brand": {
    "name": "KRIDAAN Collections",
    "tagline": "Tradition Woven with Elegance",
    "description": "…used for Google and link previews…",
    "logo": "/images/brand/kridaan-logo.webp"
  },
  "contact": {
    "whatsappNumber": "919962190407",   // country code + number, digits only
    "phone": "",                        // as displayed, e.g. "+91 99621 90407"
    "email": ""                         // e.g. "hello@kridaan.in"
  },
  "address": {
    "line1": "",      // shop / door no. and street      e.g. "No. 12, Gandhi Street"
    "line2": "",      // building / landmark (optional)  e.g. "Near Bus Stand"
    "area": "",       // locality                        e.g. "T. Nagar"
    "city": "",       //                                 e.g. "Chennai"
    "state": "",      //                                 e.g. "Tamil Nadu"
    "pincode": "",    // 6 digits                        e.g. "600017"
    "country": "India",
    "mapUrl": ""      // Google Maps → Share → Copy link
  },
  "businessHours": "",   // e.g. "Mon–Sat 10 AM – 8:30 PM · Sunday closed"
  "social": {
    "instagram": "",     // full link, e.g. "https://instagram.com/kridaancollections"
    "facebook": "",
    "youtube": ""
  }
}
```

The address parts are joined into one line on the site, e.g.
*No. 12, Gandhi Street, Near Bus Stand, T. Nagar, Chennai – 600017, Tamil Nadu, India*.
Empty parts are skipped, so you can fill only what you have.
(The `//` notes above are for explanation only – JSON files cannot contain comments.)

**WhatsApp number on Vercel:** you can also set `NEXT_PUBLIC_WHATSAPP_NUMBER` in Vercel → Settings →
Environment Variables. If set, it wins over `site.json`.

---

## ② `content/products.json` – products

```json
{
  "id": "KC-SLK-012",
  "slug": "kanchipuram-silk-saree-peacock-blue",
  "name": "Kanchipuram Silk Saree – Peacock Blue",
  "category": "silk-sarees",
  "price": 7499,
  "originalPrice": 8999,
  "description": "Short paragraph shown on the product page.",
  "images": ["/images/products/kc-slk-012/1.webp", "/images/products/kc-slk-012/2.webp"],
  "availability": "in_stock",
  "isNewArrival": true,
  "isTrending": false,
  "isBestSeller": false,
  "isFeatured": false,
  "details": { "fabric": "Pure silk", "length": "5.5 m + blouse", "occasion": "Wedding", "care": "Dry clean" },
  "tags": ["kanchipuram", "blue"],
  "isDemo": false,
  "createdAt": "2026-12-08",
  "updatedAt": "2026-12-08"
}
```

| Field | Rule |
| --- | --- |
| `id` | CAPITALS-DIGITS-DASHES. **Never change it** after publishing – customers' wishlists store it. Suggested prefixes: `KC-SLK` silk, `KC-CTN` cotton, `KC-HDL` handloom, `KC-DSG` designer, `KC-TRD` traditional, `KC-DRM` dress materials, `KC-WMN` women, `KC-KID` kids. |
| `slug` | lowercase-words-with-dashes, unique. Becomes the link `/product/<slug>`. |
| `category` | one of: `silk-sarees`, `cotton-sarees`, `handloom-sarees`, `designer-sarees`, `traditional-sarees`, `dress-materials`, `womens-fashion`, `kids-fashion` |
| `price` / `originalPrice` | rupees as plain numbers (`2499`, not `"₹2,499"`). `originalPrice` can be `null`; when higher than `price` it shows struck through with the % off. |
| `availability` | `in_stock`, `limited` (“Only a few left”) or `out_of_stock` |
| `isNewArrival` / `isTrending` / `isBestSeller` / `isFeatured` | `true` puts the product in that collection / homepage section automatically. |
| `details` | any extra label → value pairs are shown in the details table. |
| `isDemo` | `false` for real products. |

**Images:** put photos in `public/images/products/<id in lowercase>/` named `1.webp`, `2.webp`…
Portrait **4:5** (e.g. 1000×1250 px) looks best; JPG/PNG also work. The first image is the card photo.

**Removing a product:** delete its entry. Customers who had it in their wishlist see “no longer available”
instead of an error. You can also keep it and set `"availability": "out_of_stock"`.

**Removing the demo products:** delete all entries with `"isDemo": true` and the matching
`public/images/products/kc-…` folders. ⚠ Do not run `npm run seed:demo` after adding real products – it overwrites `products.json`.

---

## ③ `content/categories.json`

Names, taglines, descriptions and display order of the 8 categories can be edited freely.
`image` is optional (`null` = use a product photo). Adding a brand-new category slug needs a small code change
(see `src/types/catalog.ts`), which is planned for the admin portal phase.

## ④ `content/collections.json`

- `affordablePriceLimit` – products at or below this price appear in “Affordable Collections”.
- `collections` – automatic collections; they fill themselves from product flags, so you don't list products here.
- `heroSlides` – homepage banner slides: text, buttons and two images
  (desktop 1920×960, mobile 900×1200) in `public/images/banners/`.
- `featured` – the three featured collection cards (4:5 images).

---

## Publishing

1. Edit the files (by hand, or with the admin website in `../kridaan-admin`, which does the same through GitHub commits).
2. `npm run check:content`
3. Commit and push → Vercel rebuilds and the site updates in about a minute.

## Where the code reads these files (for developers)

| File | Read only by |
| --- | --- |
| `site.json` | `src/config/site.ts` → `siteConfig`, `WHATSAPP_NUMBER` |
| `products.json`, `categories.json`, `collections.json` | `src/lib/catalog.ts` (validates, normalises, queries) |

Components never import the JSON directly, so the data format can evolve in one place.
