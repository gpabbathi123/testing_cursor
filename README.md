# Rangbaaz

Rangbaaz is a local-only clothing shop for Indian and western wear, made for Gnaneshwar Pabbathi. It runs on your machine. It does not take payment, and it is not for deployment.

Next.js (App Router), TypeScript, and Tailwind render the catalog on the server, so filters, product pages, and titles stay shareable and fast without a separate frontend build. Orders, accounts, wishlists, and the cart sit in a SQLite file through Node’s built-in `node:sqlite` (`DatabaseSync`). That avoids a hosted database and native addons: one Node process serves the shop, the file stays in `data/`, and nothing is paid for or sent off the machine. `node:sqlite` is still marked experimental in Node 22; it is the right fit here because the shop is local and single-process.

## Setup

Requires Node.js 22.13 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

```bash
npm test
npm run typecheck
npm run assets   # redraw the fallback garment sketches used only for products added in the admin desk
```

The database is created on first launch at `data/rangbaaz.sqlite`. Delete that file to reseed the catalog and demo accounts. Optional settings are in `.env.example`. Copy it to `.env.local` only if you want to override them. Do not commit `.env.local`.

## Demo logins

These are fake local accounts, seeded into SQLite:

| Who | Email | Password |
| --- | --- | --- |
| Admin (studio desk) | `admin@rangbaaz.local` | `Rangbaaz#Demo1` |
| Customer | `customer@rangbaaz.local` | `Rangbaaz#Shop1` |

Admin pages: http://localhost:3000/admin

Promo codes: `RANG10`, `FESTIVE500` (₹500 off from ₹2,999), `WELCOME15`, `BAZAAR20`.

Try pincode `500034` (Hyderabad, next day) or `560001` (Bengaluru). `999999` is outside the demo map.

## What the shop does

- Home, with an offer carousel and Men, Women, and Kids rooms
- Listing pages with search, filters, sort, and pagination
- Product pages with gallery zoom, size, colour, GST split, and reviews
- Wishlist, cart, and a mock checkout (UPI, card, net banking, cash on delivery)
- Pincode check and order tracking
- Signup and login
- Admin for products and order status
- Promo codes, newsletter, contact, FAQ, returns, and an Indian size guide
- English, Hindi, and Telugu, plus light and dark

Checkout records the payment *choice* only. It never asks for a card number, UPI ID, or OTP, and it never charges anyone.

## Architecture

Browser pages are React Server Components. Interactive pieces (cart, quick view, carousel, checkout form) are small client components. They call route handlers under `app/api`, which use the libraries in `lib/`. Business rules for GST, promos, and pincodes are plain functions with tests in `tests/`.

Prices are stored in paise and shown in rupees, GST included. The assumption follows apparel GST from 22 September 2025: 5% when the inclusive price is ₹2,500 or below, otherwise 18%. The discount is applied to the inclusive total, then GST is split out of what remains.

A guest cart is tied to an httpOnly cookie. Logging in merges it into the account. Passwords are hashed with scrypt. Session tokens are random and only their SHA-256 hashes are stored. Mutations check the `Origin` header. SQL uses bound parameters. Admin actions check the admin role.

## Imagery

Every catalog picture under `public/assets/products/{men,women,kids}/` is an original studio photograph of the garment on a plain background. The clothes are empty: no model, and no picture taken from another shop. Alt text names the garment, colour, and fabric. A product added later from the admin desk still gets a simple sketch until a photo is supplied.

## Notes

- Accessibility: skip link, visible focus, form labels, dialog labels, carousel controls, and a pause button. Motion is reduced when the visitor asks for that.
- Performance: server-rendered lists, paginated grids, one font family plus Devanagari and Telugu, and small SVGs with set width and height.
- SEO: unique titles and descriptions, product JSON-LD, a sitemap, and a clothing-store description. The demo sends `noindex` and disallows crawlers because it must stay local and it ships a demo password.
- Security: local only, no third-party calls, no secrets in git, no raw card data. Do not expose port 3000 to the public internet. Use made-up names and addresses in checkout.
