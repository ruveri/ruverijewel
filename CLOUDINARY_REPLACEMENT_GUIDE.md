# Cloudinary Asset & Replacement Reference — Ruveri Jewel

This document lists every place in the codebase and database where Cloudinary (`res.cloudinary.com/dbupmfblp/...`) is referenced so you can replace those URLs with local `public/` paths or a new image/video host when ready.

---

## 1. Hardcoded Cloudinary URLs in Code

| File | Line | Type | Current Value | Replacement Target |
| :--- | :--- | :--- | :--- | :--- |
| [`app/nopage/home/home4.jsx`](app/nopage/home/home4.jsx#L5-L6) | 5–6 | Video (`VIDEO_SRC`) | `https://res.cloudinary.com/dbupmfblp/video/upload/v1778086706/lv_0_20260506125250_1_m9cnps.mp4` | Local path (e.g. `/videos/showcase.mp4` in `public/videos/`) or new CDN video URL |
| [`next.config.js`](next.config.js#L6-L7) | 6–7 | CSP Header (`img-src`, `media-src`) | `https://res.cloudinary.com` | Update or keep if using a new CDN domain |

---

## 2. Database-Stored Product Media (`MongoDB`)

All product images (and optional product videos) are stored in **MongoDB** in the **`products`** collection (schema: [`app/models/product.js`](app/models/product.js#L77-L94)):

- `img1` *(required)* — Primary product image (e.g. `https://res.cloudinary.com/dbupmfblp/image/upload/f_auto,q_90/TNE1496B_ttcxxb.jpg`)
- `img2` *(required)* — Secondary / hover product image
- `img3` *(optional)* — Additional gallery image or `.mp4` video
- `img4` *(optional)* — Additional gallery image or `.mp4` video

### How to find all affected products in MongoDB
Run this filter in MongoDB Compass / `mongosh` on the `products` collection:
```js
{
  $or: [
    { img1: /dbupmfblp/i },
    { img2: /dbupmfblp/i },
    { img3: /dbupmfblp/i },
    { img4: /dbupmfblp/i }
  ]
}
```

### Code files that render `img1`–`img4` from MongoDB
*(These files do not hardcode Cloudinary URLs — they will automatically show the new images once the `img1`–`img4` fields in MongoDB are updated.)*

| File | Lines | Usage |
| :--- | :--- | :--- |
| [`app/nopage/home/Products.jsx`](app/nopage/home/Products.jsx#L553-L554) | 553–554 | Collection grids (`/rings`, `/bangles`, `/bracelets`, `/earrings`, `/necklace`, `/pendents`, `/mencollections`, `/kidscollections`, `/spiritual`) |
| [`app/products/[slug]/ProductPageClient.jsx`](app/products/%5Bslug%5D/ProductPageClient.jsx#L807) | 807, 874, 914 | Product detail gallery, cart snapshot, and `img1`–`img4` media switcher |
| [`app/products/[slug]/page.jsx`](app/products/%5Bslug%5D/page.jsx#L37) | 37, 70 | Dynamic Open Graph / Twitter metadata & `Product` JSON-LD |
| [`app/nopage/cart/cart1.jsx`](app/nopage/cart/cart1.jsx#L200-L202) | 200–202, 271–273 | Cart item thumbnails (mobile & desktop) |
| [`app/wishlist/page.jsx`](app/wishlist/page.jsx#L378-L386) | 378–386 | Wishlist product thumbnails |
| [`app/search/[slug]/page.jsx`](app/search/%5Bslug%5D/page.jsx#L153-L160) | 153, 160 | Search results product cards |
| [`app/my-orders/page.jsx`](app/my-orders/page.jsx#L187) | 187 | Order history item thumbnails |
| [`app/nopage/shop/shop1.jsx`](app/nopage/shop/shop1.jsx#L138-L145) | 138–145 | Shop page product cards |
| [`app/nopage/components/ProductDetail.jsx`](app/nopage/components/ProductDetail.jsx#L81) | 81, 101, 147, 195 | Legacy product detail component |

---

## 3. Recommended Replacement Structure (When Ready)

- **If storing images in this repo (`public/`):**
  1. Place compressed `.webp` / `.jpg` product images in `public/products/<filename>.webp` (and video in `public/videos/<filename>.mp4`).
  2. Update `VIDEO_SRC` in [`app/nopage/home/home4.jsx`](app/nopage/home/home4.jsx#L5-L6) to `"/videos/<filename>.mp4"`.
  3. Update MongoDB `img1`–`img4` URLs from `https://res.cloudinary.com/dbupmfblp/...` to `"/products/<filename>.webp"`.
- **If using an external CDN (e.g., Cloudflare R2 / ImageKit):**
  1. Upload assets to your new bucket/CDN.
  2. Update `VIDEO_SRC` in [`home4.jsx`](app/nopage/home/home4.jsx#L5-L6) and `img1`–`img4` in MongoDB to the new CDN URLs.
  3. Add the new CDN domain to `img-src` / `media-src` in [`next.config.js`](next.config.js#L6-L7).
