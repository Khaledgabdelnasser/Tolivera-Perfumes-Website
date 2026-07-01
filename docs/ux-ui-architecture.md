# Tolivera Perfume — UX/UI Architecture

> **Status:** Draft for approval · **Audience:** Product, Design, Frontend · **Scope:** Customer-facing storefront (web, responsive)
> **Grounded in:** the storefront API (`api-website.md`) and the Tolivera brand mark (`/public/logo.png`).
> **Rule:** No production frontend code is written until this architecture is approved.

This document is the single source of truth for the storefront experience *before* development. Every page, flow, and component is mapped to what the backend can actually serve, so engineering can build without guessing. Decision callouts are tagged:

- ✅ **Supported** — backed by an existing API endpoint/field.
- ⚠️ **Constraint** — a real limit of the current API the design must respect.
- ◆ **Recommendation** — a backend/product change that would unlock a better experience (deferrable).

---

## Table of Contents

1. [Brand Vision](#1-brand-vision)
2. [User Personas](#2-user-personas)
3. [User Journey](#3-user-journey)
4. [Information Architecture](#4-information-architecture)
5. [Sitemap](#5-sitemap)
6. [Navigation Design](#6-navigation-design)
7. [Wireframe Structure — Every Page](#7-wireframe-structure--every-page)
8. [Homepage Section Breakdown](#8-homepage-section-breakdown)
9. [Shop Page Layout](#9-shop-page-layout)
10. [Product Page Layout](#10-product-page-layout)
11. [Checkout Flow](#11-checkout-flow)
12. [Account Dashboard Layout](#12-account-dashboard-layout)
13. [Component Library](#13-component-library)
14. [Design System](#14-design-system)
15. [Responsive Strategy](#15-responsive-strategy)
16. [Accessibility Guidelines](#16-accessibility-guidelines)
17. [UX Best Practices](#17-ux-best-practices)
18. [Visual Style Guide](#18-visual-style-guide)
19. [Design Tokens](#19-design-tokens)
20. [Development Handoff Notes](#20-development-handoff-notes)

---

## API Reality Check (read this first)

The single most important input to this design is what the storefront API actually exposes. These are the load-bearing constraints; every section below honors them.

| Area | What the API gives us | Design consequence |
|------|----------------------|--------------------|
| **Product model** | name, slug, description (free text), `price`/`effective_price`/`on_sale`, `quantity` (stock), `images[]`, category + subcategory, `rating_avg`/`rating_count`/`sold_count` | ⚠️ **No structured fragrance data** — no top/heart/base notes, concentration (EDP/EDT), volume/size, longevity, or ingredients as fields. The luxurious "fragrance pyramid" must come from `description` (parsed) or a backend extension. |
| **Variants/sizes** | One product = one price = one stock count. No variant array. | ⚠️ No 50ml/100ml selector unless each size is its own product. |
| **Categories** | `GET /categories` returns categories + nested subcategories + product counts in one call | ✅ Powers mega-menu, filters, and category cards from a single request. |
| **Discounts** | `on_sale` + `effective_price` (charge price) + `price` (was price) | ✅ Show `effective_price`, strike `price`, gate all sale UI on `on_sale` (never on `discount_percent`). |
| **Sorting** | `new_arrivals` (default), `recommended`, `best_sellers`, `you_may_like`, `price_asc`, `price_desc` | ✅ "New Arrivals" & "Best Sellers" are **sort views of Shop**, not separate catalogs. |
| **Filtering (server)** | `search`, `category_id`, `sub_category_id`, `min_price`, `max_price`, `sort`, `page`, `limit` | ⚠️ No server filter for rating, on-sale, gender, or fragrance family. Gender = a category. Others need ◆ backend support or client-side filtering of a page. |
| **Cart** | Authenticated only. Server computes line pricing, `items_total`, `discount_total`, `shipping_fee`, `total_amount`. | ⚠️ **No guest cart endpoint** → guest cart lives client-side and merges on login. |
| **Wishlist** | Authenticated only. `GET /wishlist/ids` returns id array for heart states. | ⚠️ Guest wishlist is client-side; heart action prompts/falls back to login. |
| **Coupons** | `POST /coupons/apply` previews against the cart; redeem by passing `coupon_code` at checkout | ✅ Live coupon preview in cart; redemption is atomic at checkout. |
| **Checkout** | `POST /orders/checkout` with `address_id`, `payment_method` (CARD/CASH), `coupon_code`. CARD → Stripe-**hosted** `checkout_url`; CASH → COD, order PENDING. | ⚠️ Payment is a **redirect to Stripe**, not an embedded card form. Success page **polls** `GET /orders/:id` until `PAID`. |
| **Shipping** | A single computed `shipping_fee` (recomputed on discounted subtotal; affects free-ship threshold) | ⚠️ No choice of shipping methods/carriers. "Shipping step" becomes a review + threshold messaging, not a rate picker. |
| **Reviews** | List (paginated), create (auth, **one per user per product**), edit/delete own. rating 1–5 + optional comment. | ⚠️ No review photos, no "verified purchase" flag, no helpful-voting. Card = avatar, name, stars, comment, date. |
| **Account** | profile (name, phone, image), change password (logs out everywhere), addresses CRUD with default | ✅ Maps cleanly to an account dashboard. |
| **Money & locale** | `currency: egp`, prices in **minor units** (`19999` = `199.99`), addresses are **Egypt** (governorate = `state`, `country: "EG"`) | ✅ Format as EGP; Egyptian phone + governorate fields. ◆ Arabic/RTL is a strong future enhancement for this market. |

---

## 1. Brand Vision

### Essence
**Tolivera Perfume** is a botanical-luxury fragrance house. The mark — an interlocked **T·P** monogram in deep pine green resting on warm sand — signals *nature refined into something precious*. Not cold, clinical luxury (black/chrome), but **warm, organic, editorial luxury**: apothecary meets fashion magazine.

> **North star:** *"A fragrance journal you can shop."* The site should feel like turning the pages of a quiet, expensive magazine — generous white (sand) space, large imagery, restrained type, and moments of stillness — where buying is effortless and never shouty.

### Brand pillars
1. **Botanical** — green, natural, ingredient-led storytelling.
2. **Editorial** — magazine layouts, large headlines, photography-first.
3. **Restraint** — minimal UI, few accents, generous space; luxury through *subtraction*.
4. **Warmth** — sand/greige canvas and warm charcoal text instead of stark white/black.
5. **Craft** — micro-detail: refined motion, perfect type, considered empty states.

### Tone of voice
Confident, sensory, sparing. Short editorial sentences. Describes *feeling and scent*, not specs. "An amber hush at dusk." Never "BUY NOW!! 50% OFF!!".

### Brand color truth (vs. the brief)
The brief says *"Dark Premium Theme."* The actual mark is **pine green on sand** — a *light, warm* identity. The resolution:
- **Default theme = "Editorial Sand"** (light): warm sand canvas, pine-green ink and CTAs, brass accent. This is the brand.
- **Optional theme = "Forest Noir"** (dark): deep green-black canvas, sand text, brass accents — an elegant night mode, not the primary.

⚠️ The repo's `globals.css` currently ships a **purple SaaS placeholder** palette (`--primary: #7f56d9`). It must be replaced with the tokens in §19 before any UI work.

---

## 2. User Personas

Five personas, prioritized. Each notes which API realities matter to them.

### P1 — "The Connoisseur" · Layla, 34, Cairo · *Primary*
Buys fragrance as self-expression; already knows niche houses.
- **Goals:** discover a signature scent; understand the *story* of a fragrance; trust quality.
- **Pain points:** thin product info; generic "fresh/woody" tags; sites that feel like a supermarket.
- **Behavior:** reads descriptions deeply, checks reviews, compares 2–3, returns over days before buying.
- **Expectations:** rich PDP storytelling, beautiful imagery, reviews that feel real.
- **API note:** ⚠️ she wants the scent pyramid — which isn't structured data yet. The PDP must still satisfy her via editorial description + notes (see §10 graceful degradation).

### P2 — "The Gifter" · Omar, 41, Giza · *Primary*
Buying a present, often last-minute, unsure of taste.
- **Goals:** find a safe, impressive gift fast; gift-ready presentation; reliable delivery date.
- **Pain points:** decision paralysis; fear of wrong choice; unclear shipping.
- **Behavior:** filters by "Best Sellers" / "Gift Sets", trusts ratings and sold-count, wants speed.
- **Expectations:** curated gift guidance, clear price, fast checkout, cash-on-delivery option.
- **API note:** ✅ `best_sellers` sort + `sold_count` + Gift Sets category serve him; ✅ CASH (COD) lowers his risk.

### P3 — "The Loyalist" · Nour, 29, Alexandria · *Secondary*
Returning customer; reorders favorites; tracks orders.
- **Goals:** re-buy quickly; track current order; manage addresses.
- **Pain points:** re-entering details; losing order history.
- **Behavior:** logs in, goes to Account → Orders → "Buy again".
- **Expectations:** saved addresses, fast reorder, order status clarity.
- **API note:** ✅ `GET /orders` history + saved addresses; "Buy again" = re-add order items to cart. ⚠️ order status updates beyond `PAID` come from admin; surface what's available.

### P4 — "The First-Timer" · Sara, 24, mobile-first · *Secondary*
New visitor, browsing on a phone over a weak connection, skeptical.
- **Goals:** browse beautiful things; understand if it's legit; cheap entry point.
- **Pain points:** slow pages, forced signup, hidden costs.
- **Behavior:** scrolls home, taps a few products, builds a guest cart, may bounce at login wall.
- **Expectations:** instant browsing without account, transparent totals, easy guest cart.
- **API note:** ⚠️ cart is auth-only → she gets a **client-side guest cart**; we defer the login wall to checkout, then merge.

### P5 — "The Skimmer" · Khaled, 38 · *Tertiary*
Time-poor, wants the obvious bestseller and out.
- **Goals:** minimum clicks to a great default.
- **Behavior:** Home → Best Sellers → top product → buy.
- **Expectations:** one strong recommendation, sticky buy button, no friction.

**Design implications:** lead with story (P1) but keep a fast lane (P5); never wall browsing or cart behind login (P4); make reorder and tracking trivial (P3); curate for gifting (P2).

---

## 3. User Journey

```
        ┌─────────────────────────────────────────────────────────────────────┐
        │  ENTRY: organic / social / campaign banner / direct                  │
        └─────────────────────────────────────────────────────────────────────┘
                 │
                 ▼
        ┌──────────────┐   exit: bounce ──► retarget via newsletter capture
        │  LANDING/HOME│
        └──────┬───────┘
               │ discover
     ┌─────────┼───────────────┬────────────────────┐
     ▼         ▼               ▼                     ▼
  Mega-menu  Search        Home rails           Banner click
  (category) (query)     (New/Best/Sale)        (campaign)
     └─────────┴───────────────┴────────────────────┘
               │
               ▼
        ┌──────────────┐  filter/sort/paginate     exit: too few results ──► refine / clear filters
        │   SHOP / PLP │  ◄──────────────────────┐
        └──────┬───────┘                          │
               │ open product / quick-view        │
               ▼                                   │
        ┌──────────────┐  ── related/recently viewed ──► back to PLP
        │  PRODUCT/PDP │
        └──────┬───────┘
        add to cart│   │ wishlist (♥) ─► [auth?] yes: save · no: prompt/login or local-save
               ▼
        ┌──────────────┐  keep shopping ──► back to Shop
        │   MINI-CART  │  apply coupon (preview)
        └──────┬───────┘
               │ view cart / checkout
               ▼
        ┌──────────────┐  empty ──► "Discover" CTA
        │   CART PAGE  │  coupon preview · shipping/threshold
        └──────┬───────┘
               │ checkout
               ▼
        ┌──────────────┐   GUEST? ──► login / register / continue → merge guest cart
        │  AUTH GATE   │   (deferred to here, not earlier)
        └──────┬───────┘
               ▼
   ┌───────────────────────────── CHECKOUT ─────────────────────────────┐
   │  Step 1 Address ─► Step 2 Review+Shipping ─► Step 3 Payment method  │
   └───────────────────────────────────────────────────┬────────────────┘
                                                        │
                          ┌─────────── CARD ────────────┴──── CASH (COD) ───────────┐
                          ▼                                                          ▼
                 Redirect → Stripe hosted page                          Order placed PENDING
                          │ success/cancel return                                    │
                          ▼                                                          ▼
        ┌─────────────────────────── ORDER SUCCESS ───────────────────────────────┐
        │  poll GET /orders/:id until PAID (CARD) · show confirmation (CASH)        │
        └───────────────────────────────────────┬──────────────────────────────────┘
                                                 │
                          ┌──────────────────────┼───────────────────────┐
                          ▼                       ▼                       ▼
                    Account/Orders          Continue shopping        Leave a review (later)
                          │
                          ▼
                    REORDER ("Buy again") ─► Cart ─► Checkout (fast path, saved address)
```

**Key exit points & mitigations**
- **Home bounce** → newsletter capture + retargeting; strong hero.
- **PLP "too few results"** → smart empty state with one-tap "clear filters" + bestsellers fallback.
- **Login wall at cart** (the classic killer) → **avoided**: cart is guest-friendly; auth only at checkout, with "continue as guest? → you'll create an account at the last step" framing.
- **Payment redirect anxiety** → explicit "You'll complete payment securely via Stripe" copy before redirect; on return, clear polling state.
- **Abandoned cart** → persistent cart, email capture, gentle reminder (◆ requires email infra).

---

## 4. Information Architecture

Principles: shallow (≤3 taps to any product), category-led, with sort-views surfaced as shortcuts. The catalog tree is **driven by `GET /categories`** (categories → subcategories), so the menu is data-driven, not hardcoded.

```
Tolivera
├── Home
├── Shop  (PLP — the one real catalog surface; everything below is a filtered/sorted view of it)
│   ├── All Fragrances              → /shop
│   ├── [Category]                  → /shop?category={id}     (dynamic from API)
│   │     └── [Subcategory]         → /shop?category={id}&sub={id}
│   ├── New Arrivals                → /shop?sort=new_arrivals     (sort view)
│   ├── Best Sellers                → /shop?sort=best_sellers     (sort view)
│   ├── On Sale                     → /shop  (client-filter on_sale)  ⚠️ see note
│   └── Gift Sets                   → /shop?category={giftset id}  (category, if modeled)
├── Collections   ◆ editorial groupings — needs a "collection" concept (see note)
├── Journal       ◆ editorial/blog — no API; CMS or static (see note)
├── About
├── Contact
├── Wishlist                        (auth or local)
├── Cart  →  Checkout  →  Order Success
├── Account
│   ├── Dashboard
│   ├── Orders   → Order Detail → Reorder
│   ├── Addresses
│   ├── Profile
│   └── Settings (password, preferences, logout)
├── Auth: Login · Register · (Forgot password ◆)
└── Utility: Search results · FAQ · Shipping & Returns · Privacy · Terms · 404
```

**IA notes & decisions**
- ⚠️ **"New Arrivals" / "Best Sellers" are sort views**, not separate endpoints. They render `/shop?sort=…` with a tailored header. Treat them as marketing entry points, one catalog underneath.
- ⚠️ **"On Sale"** has no server filter. Options: (a) ◆ add `on_sale` filter to `GET /products` (preferred), or (b) client-side filter the current page (incomplete), or (c) drive a "Sale" landing from a **PROMO banner** + `you_may_like`. Recommend (a).
- ⚠️ **"Collections"** and **"Journal"** have no backing API. Decision: ship v1 with **Collections = curated category/banner landing pages** and **Journal = static/CMS** (or omit from v1 nav and add when content exists). Don't promise editorial we can't fill.
- ✅ **Gift Sets** works if admins create it as a category.
- **Gender** (Men's/Women's/Unisex) is modeled as **top-level categories**; the mega-menu reflects whatever categories exist.

---

## 5. Sitemap

| # | Page | Route | Auth | Data source | Index? |
|---|------|-------|------|-------------|--------|
| 1 | Home | `/` | public | `GET /banners`, `GET /categories`, `GET /products?sort=…` | yes |
| 2 | Shop / PLP | `/shop` | public | `GET /products` (+ filters), `GET /categories` | yes |
| 3 | Product (PDP) | `/product/[slug]` | public | `GET /products/:slug`, `GET /products/:id/reviews` | yes |
| 4 | Search results | `/search?q=` | public | `GET /products?search=` | no |
| 5 | Wishlist | `/wishlist` | auth/local | `GET /wishlist` or local | no |
| 6 | Cart | `/cart` | public (guest) | `GET /cart` or local; `POST /coupons/apply` | no |
| 7 | Checkout | `/checkout` | auth (gate) | addresses, cart, `POST /orders/checkout` | no |
| 8 | Order success | `/checkout/success?order=` | auth | poll `GET /orders/:id` | no |
| 9 | Account dashboard | `/account` | auth | `GET /users/me`, recent `GET /orders` | no |
| 10 | Orders | `/account/orders` | auth | `GET /orders` | no |
| 11 | Order detail | `/account/orders/[id]` | auth | `GET /orders/:id` | no |
| 12 | Addresses | `/account/addresses` | auth | addresses CRUD | no |
| 13 | Profile | `/account/profile` | auth | `GET/PATCH /users/me` | no |
| 14 | Settings | `/account/settings` | auth | `PATCH /users/me/password`, prefs | no |
| 15 | Login | `/login` | public | `POST /auth/login` | no |
| 16 | Register | `/register` | public | `POST /auth/register` | no |
| 17 | About | `/about` | public | static | yes |
| 18 | Contact | `/contact` | public | static + form (◆ endpoint) | yes |
| 19 | FAQ | `/faq` | public | static | yes |
| 20 | Shipping & Returns | `/shipping-returns` | public | static | yes |
| 21 | Privacy | `/privacy` | public | static | yes |
| 22 | Terms | `/terms` | public | static | yes |
| 23 | 404 | `*` | public | — | no |
| (◆) | Journal / Collections | `/journal`, `/collections` | public | CMS/static | yes |

---

## 6. Navigation Design

### Desktop — top bar (sticky)
```
┌───────────────────────────────────────────────────────────────────────────────┐
│  [≡ optional]   TOLIVERA          Shop ▾   Collections   Journal   About        │  ← row 1
│                 (wordmark)                                          ⌕  ♥  ◑  ⛺  │     icons: search, wishlist, theme, cart
└───────────────────────────────────────────────────────────────────────────────┘
   • Transparent over hero on Home (logo+icons in pine), turns solid sand on scroll.
   • Cart icon shows a small count badge; wishlist shows count when >0.
   • "Shop ▾" opens the mega-menu on hover (desktop) / tap (touch).
```

**Mega-menu (Shop)** — built from `GET /categories`:
```
┌──────────────────────────── MEGA MENU ──────────────────────────────────────┐
│  BY CATEGORY            BY MOOD/SORT          FEATURED                         │
│  ───────────            ────────────          ────────                        │
│  Women's      →         New Arrivals          ┌───────────────┐               │
│    Floral · Oud …       Best Sellers          │  editorial     │  promo image  │
│  Men's        →         Recommended           │  image card    │  from a HERO/ │
│    Woody · Fresh …      On Sale               │  "The Amber    │  PROMO banner │
│  Unisex       →         Price ↑ / ↓           │   Edit"        │               │
│  Gift Sets              You May Like          └───────────────┘               │
└──────────────────────────────────────────────────────────────────────────────┘
   • Left columns = real categories + their subcategories (live data, product counts as hint).
   • Middle = sort shortcuts (deep-link to /shop?sort=…).
   • Right = one merchandised tile (image from a banner) — keeps it editorial, not a wall of links.
```

### Mobile — bottom-anchored + drawer
```
Top bar:  [≡]      TOLIVERA      [⌕] [⛺]
Drawer (≡): full-height sheet
   Search field
   Shop ▸  (accordion → categories → subcategories)
   New Arrivals · Best Sellers · On Sale
   Collections · Journal · About · Contact
   ──────────────
   ♥ Wishlist   ·   Account / Sign in
   Theme toggle
Bottom bar (optional, on PLP/PDP): [Home] [Shop] [♥] [Cart •] [Account]
```
- ⚠️ Mega-menu collapses to **accordion** on mobile (categories from API).
- Search opens a **full-screen overlay** with recent searches + suggested categories.

### Behaviors
- **Sticky:** top bar sticks; hides on scroll-down, reveals on scroll-up (mobile) to maximize content.
- **Scroll:** transparent→solid transition on Home; subtle bottom hairline border when solid.
- **Hierarchy:** Wordmark (brand) > Shop (primary task) > Cart/Search (utility) > secondary links.
- **Search:** debounced (reuse the `debounce` util) typeahead hitting `GET /products?search=`, showing top 5 + "see all results".
- **Cart/Wishlist counts:** live from cart `items` length and `GET /wishlist/ids` (or local counts when guest).

---

## 7. Wireframe Structure — Every Page

For each page: **Purpose · Goals · Primary/Secondary CTA · Hierarchy · States · Responsive.** Wireframes are low-fidelity (structure only).

### 7.0 Universal page chrome
- **Header** (nav, §6) + **Footer** (§13) on all pages except full-screen checkout (reduced header).
- **States vocabulary** used throughout: **Loading** (skeletons, never spinners-only), **Empty** (illustration + 1 CTA), **Error** (inline, retry, human copy), **Success** (toast/inline).
- ✅ `CustomError` shape from the API drives error messages; show `error.error.message` and field errors under inputs.

### 7.1 Home — see §8 for full breakdown.

### 7.2 Shop / PLP — see §9.

### 7.3 Product / PDP — see §10.

### 7.4 Cart
```
┌── /cart ──────────────────────────────────────────────────────────┐
│  Breadcrumb: Home / Cart                                            │
│  ┌───────────────────────────────┐   ┌──────────────────────────┐  │
│  │  Line items (list)            │   │  ORDER SUMMARY (sticky)   │  │
│  │  ┌───────────────────────┐    │   │  Items total   199.99 EGP │  │
│  │  │ img  Name              │    │   │  Coupon  [ SAVE10  Apply ]│  │
│  │  │      30 ml · Pine      │    │   │  Discount     −40.00      │  │
│  │  │      [- 2 +]   29998   │    │   │  Shipping      30.00      │  │
│  │  │      ♥ save  · remove  │    │   │  ─────────────────────    │  │
│  │  └───────────────────────┘    │   │  Total        389.98 EGP  │  │
│  │  … more lines                 │   │  [ Checkout ]  (primary)  │  │
│  └───────────────────────────────┘   │  Secure · COD available   │  │
│  "You may also like" rail (you_may_like)│ ◄ recommendations       │  │
└────────────────────────────────────────────────────────────────────┘
```
- **Purpose:** review/edit cart, preview coupon, proceed.
- **Primary CTA:** Checkout. **Secondary:** Continue shopping; Apply coupon.
- ✅ Totals come straight from the cart object (`items_total`, `discount_total`, `shipping_fee`, `total_amount`) — never recompute client-side.
- ✅ Coupon field calls `POST /coupons/apply` → show recomputed totals + the coupon chip; on error show the API message (expired, min order, etc.).
- **Quantity:** `PATCH /cart/items/:product_id` (0 removes). Optimistic update, reconcile with returned cart.
- **Empty state:** "Your cart is quiet." + Discover bestsellers CTA.
- **Responsive:** summary moves below items on mobile, with a **sticky checkout bar** pinned to the viewport bottom.

### 7.5 Mini-cart (drawer) — see §13.

### 7.6 Checkout — see §11.

### 7.7 Order Success
```
┌── /checkout/success?order=clx ───────────────────────────────────┐
│            ✓ (calm checkmark, brass)                              │
│        "Thank you, Layla."                                        │
│   Order #clx…  ·  status pill: [ Processing payment… ] / [ Paid ] │
│   ┌─ summary card ─────────────────────────────────────────────┐ │
│   │ items, totals, shipping address snapshot                    │ │
│   └────────────────────────────────────────────────────────────┘ │
│   [ View order ]   [ Continue shopping ]                          │
└──────────────────────────────────────────────────────────────────┘
```
- ⚠️ **CARD:** poll `GET /orders/:id` until `status: PAID`; show "Processing payment…" with a calm animated state, then flip to "Paid". Handle Stripe **cancel/return** gracefully (order stays PENDING → "Payment not completed — retry" CTA re-initiates checkout).
- ✅ **CASH:** immediate "Order placed — pay on delivery" confirmation.

### 7.8 Auth — Login / Register
```
┌── /login ──────────────┐   ┌── /register ───────────────┐
│  [editorial image | form]│   │  [editorial image | form]  │
│  Email                  │   │  Name                      │
│  Password   (show/hide) │   │  Email                     │
│  [ Sign in ]            │   │  Password (strength 8–72)  │
│  Forgot? (◆)            │   │  [ Create account ]        │
│  New here? Register →   │   │  Already? Sign in →        │
└─────────────────────────┘   └────────────────────────────┘
```
- ✅ `POST /auth/login` / `POST /auth/register` (returns token pair + user). Register creates an empty cart server-side.
- ⚠️ Email/password only — **no social login, no OTP** in the API. Don't show provider buttons.
- ⚠️ "Forgot password" has **no endpoint** → ◆ either add one or hide the link in v1.
- On success: **merge guest cart** (replay local items via `POST /cart/items`), merge local wishlist, then return user to their intended destination.
- Errors: map `401` to "Email or password is incorrect"; `409` (register) to "That email is already registered → Sign in".

### 7.9 Wishlist
```
┌── /wishlist ──────────────────────────────────────────┐
│  "Saved" · count                                       │
│  [ grid of product cards with filled ♥ ]               │
│  empty: "Nothing saved yet" + Discover CTA             │
└────────────────────────────────────────────────────────┘
```
- ✅ `GET /wishlist` (paginated). Heart toggles via `POST/DELETE /wishlist/items/:product_id`.
- ⚠️ Guest: local list; on the page, prompt to sign in to sync.

### 7.10 Static pages (About, Contact, FAQ, Shipping/Returns, Privacy, Terms)
- Editorial single-column max-width ~720px for prose; About is full-width editorial with imagery.
- **Contact** form ◆ needs an endpoint (or mailto/3rd-party); show store info, hours, social.

### 7.11 404 / Error boundary
```
   ✦  "This page drifted away."
   [ Back to Home ]   [ Shop fragrances ]
   + small bestsellers rail so it's a dead-end recovery, not a wall.
```

---

## 8. Homepage Section Breakdown

Order, purpose, data, and the *why*. Home is a scroll-story: **seduce → orient → prove → convert.**

| # | Section | Purpose | Data | Notes |
|---|---------|---------|------|-------|
| 1 | **Hero** | Emotional first impression; one clear path in | `GET /banners?placement=HERO` | ✅ CMS-driven carousel (1–3 slides). Full-bleed image, restrained headline from `title`/`subtitle`, one CTA → `link_url`. Auto-advance slow (6s), pause on hover, respects reduced-motion. |
| 2 | **Category portals** | Orient: Women / Men / Unisex / Gifts | `GET /categories` | ✅ 3–4 large editorial category cards (image + name + count). |
| 3 | **New Arrivals rail** | Freshness, reward returning users | `GET /products?sort=new_arrivals&limit=8` | ✅ Horizontal scroll rail of product cards; "View all" → `/shop?sort=new_arrivals`. |
| 4 | **Featured collection / Promo** | Merchandising moment | `GET /banners?placement=PROMO` | ✅ Editorial split banner → campaign/category. |
| 5 | **Best Sellers** | Social proof for the undecided (P2/P5) | `GET /products?sort=best_sellers&limit=8` | ✅ "Most loved", uses `sold_count`/`rating_avg`. |
| 6 | **Brand story** | Trust + emotion; the "magazine" beat | static | Pine-on-sand editorial block; image + 2–3 lines + "Our story" → /about. |
| 7 | **The art of notes** | Educate (and set up future pyramid) | static | Explains top/heart/base conceptually. ◆ Becomes data-driven once notes exist. |
| 8 | **Why Tolivera** | Reduce risk: authenticity, delivery, COD, returns | static | 3–4 icon+label trust points (authentic, fast EG delivery, cash on delivery, easy returns). |
| 9 | **Reviews / testimonials** | Proof from real buyers | ◆ aggregate or curated | API reviews are per-product; v1 = curated quotes or a "recently reviewed" pull. ◆ add a site-wide reviews endpoint for true automation. |
| 10 | **Instagram / lookbook** | Lifestyle aspiration | ◆ static/embed | Grid of campaign imagery → social. |
| 11 | **Newsletter** | Capture (abandoners, P4) | ◆ endpoint | Single email field, sand block, honest value prop. |
| 12 | **Footer** | Wayfinding + legal + trust | static + `GET /categories` | See §13. |

**Visual rhythm:** alternate sand-50 / sand-100 backgrounds to separate sections; 96–128px vertical padding desktop; one accent (brass) per viewport max. **Loading:** hero image priority-loads; rails show skeleton cards. **Empty:** if a banner placement is empty, the section *collapses* (no broken frame).

---

## 9. Shop Page Layout

```
┌── /shop ─────────────────────────────────────────────────────────────────────┐
│  Breadcrumb: Home / Shop / [Category]                                          │
│  H1: "Women's Fragrances"  ·  subtitle/eyebrow  ·  result count                │
│  ┌───────── TOOLBAR (sticky) ───────────────────────────────────────────────┐ │
│  │ [Filters ☰]            123 results            Sort: [ New arrivals ▾ ]    │ │
│  └────────────────────────────────────────────────────────────────────────────┘
│  ┌─────────────┐  ┌──────────────────────────────────────────────────────────┐│
│  │ FILTER RAIL │  │  PRODUCT GRID  (4-col xl · 3 lg · 2 md · 2 sm)            ││
│  │ Category    │  │  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐                          ││
│  │  □ Women's  │  │  │card │ │card │ │card │ │card │                          ││
│  │  □ Men's    │  │  └─────┘ └─────┘ └─────┘ └─────┘                          ││
│  │ Subcategory │  │  … (page of `limit`)                                      ││
│  │  (of chosen)│  │                                                           ││
│  │ Price range │  │  [ Load more ]  /  ‹ 1 2 3 … ›                            ││
│  │  [min][max] │  │                                                           ││
│  │ [Clear all] │  │                                                           ││
│  └─────────────┘  └──────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────────────────────┘
```

**Toolbar** — result count, **Sort** select (the 6 API sorts, labels per the API table), **Filters** toggle (drawer on mobile, rail on desktop). State is **URL-synced** (`?category=&sub=&min_price=&max_price=&sort=&page=`) so views are shareable and back-button-correct.

**Filters** — ✅ only what the API can serve: **Category**, **Subcategory** (of the selected category), **Price range** (min/max in EGP, converted to minor units for the query), **Search** (when arriving from search). ⚠️ Rating, On-sale, and Fragrance-family filters are ◆ deferred to backend support; do not render filters we can't honor (false affordance).

**Sort** ✅ maps 1:1 to `sort`; default `new_arrivals`.

**Pagination** — ✅ API is page/limit. Use **"Load more"** (better for editorial browsing + mobile) with URL `page` for deep-linking; offer numbered pages on desktop. Preserve scroll on back.

**Product Card** (the workhorse — see §13 for the spec):
```
┌───────────────┐
│   [♥]    [sale]│  ← wishlist toggle (top-left), on_sale badge (top-right)
│               │
│   product img │  ← 4:5 ratio, sand bg, image swaps to 2nd on hover (if images[1])
│               │
│  ⌖ Quick add  │  ← appears on hover (desktop) / always (mobile, subtle)
├───────────────┤
│ Category eyebrow            │
│ Product Name (1–2 lines)    │
│ ★ 4.5 (12)                  │  ← rating_avg (rating_count)
│ 149.99  ̶1̶9̶9̶.̶9̶9̶  EGP        │  ← effective_price + struck price when on_sale
└───────────────┘
```
- **Hover:** image swap + quick-add reveal + subtle lift shadow.
- **Quick actions:** ♥ wishlist (auth/local); ⌖ quick-add (`POST /cart/items`, qty 1) → mini-cart opens.
- **Out of stock** (`quantity === 0`): greyed, "Sold out", no add; wishlist still allowed.
- **States:** Loading = skeleton grid; **Empty** = "No fragrances match" + Clear filters + bestsellers fallback; **Error** = inline retry.

---

## 10. Product Page Layout

The PDP is where P1 is won — and where the API gap is sharpest. Design the **ideal luxury PDP**, then degrade gracefully to current data.

```
┌── /product/[slug] ───────────────────────────────────────────────────────────┐
│  Breadcrumb: Home / Shop / Category / Product                                  │
│  ┌──────────────────────────────┐   ┌──────────────────────────────────────┐  │
│  │  GALLERY (sticky-ish)         │   │  PURCHASE PANEL (sticky on desktop)   │  │
│  │  ┌────────────────────────┐   │   │  Category eyebrow                     │  │
│  │  │  large image (1:1/4:5)  │   │   │  H1 Product Name                      │  │
│  │  │                         │   │   │  ★ 4.5 (12) · 340 sold                │  │
│  │  └────────────────────────┘   │   │  149.99  ̶1̶9̶9̶.̶9̶9̶ EGP   [−25% pill]   │  │
│  │  ▢ ▢ ▢ ▢  thumbnails          │   │  ─────────────────────────────────    │  │
│  │  (images[])                   │   │  Size: [ 30ml ] [ 50ml ]  ⚠️ see note │  │
│  └──────────────────────────────┘   │  Qty [− 1 +]   (max = quantity)       │  │
│                                      │  [   Add to cart   ]  (primary, full)  │  │
│                                      │  [ ♥ Save ]   stock: "Only 3 left"     │  │
│                                      │  ✓ Authentic · COD · Easy returns      │  │
│                                      └──────────────────────────────────────┘  │
│  ── TABS / STACKED SECTIONS ────────────────────────────────────────────────  │
│  • Description (editorial prose from `description`)                            │
│  • Fragrance pyramid: Top / Heart / Base   ⚠️ needs notes data (degrade)       │
│  • Details: ingredients, how to wear  ⚠️ needs data / from description         │
│  • Shipping & Returns (static)                                                 │
│  • Reviews (list + write)                                                      │
│  ── Related products (same category) ──                                        │
│  ── Recently viewed (local) ──                                                 │
└────────────────────────────────────────────────────────────────────────────────┘
```

**Gallery** — ✅ `images[]`. Large primary + thumbnails; zoom on hover/pinch; lightbox. If only one image, hide thumb strip. Sand backdrop so bottle photography pops.

**Purchase panel** (sticky desktop, inline mobile):
- ✅ Name, category eyebrow, `rating_avg`/`rating_count`, `sold_count`, price (`effective_price` + struck `price` + percent pill **only when `on_sale`**).
- ✅ **Qty** 1..`quantity`; **Add to cart** → `POST /cart/items` → open mini-cart. Disable + "Sold out" when `quantity===0`.
- ✅ **Stock urgency**: "Only N left" when `quantity` is low (e.g., ≤5) — honest scarcity from real stock.
- ⚠️ **Size selector**: the model has **no variants**. Decision: **hide the size selector in v1** (single SKU). If sizes are needed, model each size as its own product and link them via a shared subcategory or a naming convention, then render sibling sizes as links — ◆ ideally add a `variant_group`/`volume` field.

**Fragrance pyramid & details** — ⚠️ **the core gap.**
- **v1 (no schema change):** author the **`description`** as lightly-structured content (e.g., markdown with "Top / Heart / Base" and "Ingredients" headings) and render it as styled editorial. The pyramid component shows **only if** parseable note data exists; otherwise it's omitted (no empty scaffold).
- **◆ v2 (recommended backend additions):** structured fields — `notes: { top[], heart[], base[] }`, `concentration` (EDP/EDT/Parfum), `volume_ml`, `ingredients[]`, `longevity`, `sillage`, `gender`. This unlocks the real pyramid, note-based discovery/filtering, and richer cards. *This is the highest-value product investment for a perfume store.*

**Reviews** — ✅ `GET /products/:id/reviews` (paginated, newest first). Summary header (avg + distribution from `rating_avg`/`rating_count`). **Write review** (auth) `POST` — one per user (`409` → "You've already reviewed this"; switch to edit). Edit/delete own. ⚠️ no photos/verified badge.

**Related / Recently viewed** — Related = `GET /products?category_id=…` minus current (or ◆ a real "related" endpoint); Recently viewed = **local** list of last-seen slugs.

**States** — Loading: gallery + panel skeleton, then content. Error/404: "This fragrance isn't available" + back to category. Empty reviews: "Be the first to review."

---

## 11. Checkout Flow

⚠️ Reframed around the API: payment is **Stripe-hosted (redirect)** and shipping is a **single computed fee**, so the classic "4 steps with a shipping-rate picker and embedded card form" doesn't apply. The honest, low-friction flow:

```
 AUTH GATE (only if guest)  →  [1 Address] → [2 Review & Shipping] → [3 Payment] → Stripe / COD → Success
```

**Layout:** two-column on desktop (steps left, **persistent order summary** right); single column + collapsible summary on mobile. Reduced header (logo + secure padlock + "Back to cart"), no nav clutter.

### Step 0 — Auth gate (guests only)
- Choose: **Sign in** · **Create account** · (no true guest order — checkout needs an authenticated user + `address_id`). Framed gently: "Create your account to place the order — it takes a moment and saves your details." ✅ On success, merge the guest cart.
- ⚠️ There is **no anonymous checkout** in the API; be upfront rather than dead-ending at the end.

### Step 1 — Address
- ✅ `GET /addresses` → choose saved (default pre-selected) or **add new** (`POST /addresses`).
- Fields (EG): full_name, phone (EG format), street, city, **governorate (state)**, postal_code, country (locked EG). Label optional; "set as default" checkbox.
- **UX:** inline validation, autofill-friendly, first address auto-defaults (✅ API behavior). Edit in place.
- **CTA:** Continue to review.

### Step 2 — Review & Shipping
- Order lines (read-only), **shipping fee** shown (✅ from cart `shipping_fee`), free-shipping threshold messaging ("Add 50.00 EGP for free shipping" if applicable).
- **Coupon**: apply/preview here too (`POST /coupons/apply`) if not done in cart; show discount.
- ⚠️ No carrier/method choice — present shipping as a clear single line, with estimated delivery window (static copy per region).
- **CTA:** Continue to payment.

### Step 3 — Payment method
- ✅ Choose **Card** (Stripe) or **Cash on Delivery**.
- **Place order** → `POST /orders/checkout { address_id, payment_method, coupon_code }`.
  - **CARD:** receive `checkout_url` → show a brief "Redirecting to secure payment…" interstitial → `window.location = checkout_url`. On return, land on **Success** and **poll** `GET /orders/:id` until `PAID`. ⚠️ Never mark paid client-side.
  - **CASH:** `checkout_url` is null → straight to **Success** (PENDING, "pay on delivery").
- **Trust band:** Stripe/secure-payment mark, return/refund summary, support contact.

### Step 4 — Confirmation → §7.7.

**Error handling:** ✅ surface API `400`s precisely — empty cart, item inactive, **insufficient stock** (offer to adjust qty), **coupon invalid/expired/min-order/maxed**, address not owned, or **below Stripe minimum** (CARD). Each maps to an inline, recoverable message, not a generic failure.

**Why these decisions:** fewest real steps the API allows; summary always visible (transparency = trust = luxury); payment anxiety reduced with explicit secure-redirect framing; COD lowers risk for first-time Egyptian buyers (P2/P4).

---

## 12. Account Dashboard Layout

```
┌── /account ──────────────────────────────────────────────────────────────────┐
│  Sidebar (desktop) / tab bar (mobile)        │  CONTENT                        │
│  ─────────────────────────────               │  "Welcome back, Layla"          │
│  ● Dashboard                                  │  ┌─ recent order card ────────┐ │
│  ○ Orders                                     │  │ #clx · Paid · 389.98 EGP   │ │
│  ○ Addresses                                  │  │ [ View ] [ Buy again ]     │ │
│  ○ Wishlist                                   │  └────────────────────────────┘ │
│  ○ Profile                                    │  Quick links: Addresses · ♥     │
│  ○ Settings                                   │  Saved addresses (default)      │
│  ─────────────                                │                                 │
│  ⏻ Logout                                     │                                 │
└────────────────────────────────────────────────────────────────────────────────┘
```

| Tab | Purpose | API | Notes |
|-----|---------|-----|-------|
| **Dashboard** | At-a-glance: latest order, quick reorder, default address | `GET /users/me`, `GET /orders?limit=3` | Greeting + most recent order status + shortcuts. |
| **Orders** | History, status, detail, reorder | `GET /orders` (paginated) → `GET /orders/:id` | Status pills (PENDING/PAID/…); **Buy again** re-adds items to cart. ⚠️ shipping/items are snapshots. |
| **Addresses** | Manage book; set default | addresses CRUD | Cards with default badge; add/edit/delete; set-default. |
| **Wishlist** | Saved products | `GET /wishlist` | Same grid as §7.9. |
| **Profile** | Name, phone, avatar | `GET/PATCH /users/me` | Inline edit; image upload ◆ needs storage/URL. |
| **Settings** | Password, prefs, theme, logout | `PATCH /users/me/password`, `POST /auth/logout` | ⚠️ changing password **logs out everywhere** → warn + redirect to login after. |

**States:** Orders empty → "No orders yet" + Shop CTA. Loading → row skeletons. Logout clears tokens + local cart/wishlist caches.

---

## 13. Component Library

Reusable, composable, theme-token-driven. (Repo already has `components/ui/{button,input,skeleton,sonner}` and some `shared/*` — extend, don't duplicate.) Each component lists key **variants / states**.

**Foundational**
- **Button** — variants: `primary` (pine), `secondary` (sand outline), `ghost`, `link`, `destructive`; sizes sm/md/lg; states: default/hover/active/focus-visible/disabled/loading. (Extend existing `ui/button.tsx`.)
- **Input / Field** — text, email, password (show/hide), number/stepper, textarea, select; with label, helper, error (from `CustomError` field errors), success.
- **Icon** — Lucide set (already a dep), 1.5px stroke, 20/24px.
- **Badge / Tag / Pill** — sale (brass/pine), "New", "Sold out", status (order/payment), category chip, filter chip (removable).
- **Skeleton** — card, text-line, gallery, row variants. (Extend existing.)
- **Toast** — success/error/info (Sonner already installed); use for cart add, coupon, save.

**Navigation & layout**
- **Header / Navbar** (transparent↔solid, sticky) — extend existing `layout/navbar`.
- **Mega-menu** (data-driven) + **Mobile drawer** (accordion).
- **Footer** — columns: Shop (categories from API), Help (FAQ, Shipping/Returns, Contact), Company (About, Journal), Social + newsletter + legal + payment/COD marks. Extend existing `layout/footer`.
- **Breadcrumb**, **Tabs** (PDP), **Accordion** (FAQ, mobile filters, PDP details), **Pagination / Load-more**.

**Commerce**
- **Product Card** (§9) — default/hover/loading/sold-out; with wishlist + quick-add.
- **Category Card** (editorial, image + name + count).
- **Product Gallery** (thumbs + zoom + lightbox).
- **Quantity Stepper** (bounded by stock).
- **Price** (handles `on_sale`: effective + struck + percent; formats minor-units → EGP).
- **Rating** (stars from `rating_avg`, count).
- **Mini-cart Drawer**:
  ```
  ┌─ Cart (3) ───────────────┐
  │ line · line · line       │
  │ Subtotal      199.99 EGP │
  │ [ View cart ][ Checkout ]│
  │ free-ship progress bar   │
  └──────────────────────────┘
  ```
- **Coupon input** (apply/clear, preview result, error).
- **Order Summary** (totals block, reused in cart + checkout).
- **Address Card / Form**, **Order Card** (status pill + buy-again), **Review Card** + **Review Form**.
- **Empty State** (illustration + copy + CTA), **Section Header / Eyebrow**, **Product Rail** (horizontal scroll), **Banner / Hero Slide**, **Newsletter block**, **Trust badges row**, **Theme toggle**, **Dialog/Modal**, **Tooltip**.

**Component states checklist (every interactive component):** default · hover · focus-visible · active · disabled · loading · error · empty (where applicable) · dark-theme.

---

## 14. Design System

### Color (semantic, see §19 for full token values)
- **Primary** = Pine green (brand). CTAs, links, active states.
- **Canvas/Surface** = Sand neutrals (warm). Page = sand-100, cards = sand-50/white for product imagery.
- **Ink** = warm charcoal text (not pure black).
- **Accent** = Brass — *sparingly* (≤1 per viewport): sale pills, decorative rules, highlights.
- **Functional** = success (deep green), warning (amber), error (warm brick), info.
- Contrast: pine-600 on sand-50 and ink-900 on sand-100 both exceed WCAG AA (see §16).

### Typography
- **Display (editorial serif):** Fraunces (variable; free) — headlines, hero, prices. Fallbacks: Cormorant Garamond / Playfair Display. (Premium alts: Canela, Ogg.)
- **UI / body (sans):** Geist (already installed) — nav, buttons, forms, body. Fallback: Inter.
- **Eyebrow/overline:** Geist uppercase, +0.16em tracking, 12px.
- **Scale (px / line-height):** Display 72/76 · 56/60 · H1 44/48 · H2 34/40 · H3 26/32 · H4 20/28 · Body-L 18/30 · Body 16/28 · Body-S 14/22 · Caption 12/18.

### Spacing — 4px base
`2 · 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64 · 80 · 96 · 128`. Section rhythm 96–128 (desktop) / 56–72 (mobile). Generous whitespace is a brand requirement.

### Radius
Minimal/editorial → small. `--radius` base **0.5rem**: sm 4 · md 8 · lg 12 · pill 999. Buttons md, cards md/lg, chips pill, images 0–8.

### Grid
12-col, max content **1440** (matches existing `.container`), gutter 24, responsive margins. Editorial pages use asymmetric/broken grids; PLP uses a strict product grid.

### Shadows (soft, warm-tinted)
- xs `0 1 2 rgba(26,26,23,.06)` · sm `0 4 12 rgba(26,26,23,.06)` · md `0 8 24 rgba(26,26,23,.08)` · lg `0 24 48 rgba(26,26,23,.12)`. Plus a **hover "lift"** on cards. Subtle glass (backdrop-blur) only on sticky nav/drawers.

### Motion
- Durations 150/250/400ms; easing `cubic-bezier(.2,.6,.2,1)` (calm, decelerating).
- Patterns: fade-up on scroll-in (12–16px), image swap on card hover, drawer slide, page transitions (subtle cross-fade). **All gated by `prefers-reduced-motion`.**

### Iconography & imagery
- Lucide icons, consistent stroke. Photography: editorial, lots of negative sand space, natural light, bottle-as-hero; consistent 4:5 product crops on sand.

---

## 15. Responsive Strategy

Breakpoints (match `.container`): **sm 640 · md 768 · lg 1024 · xl 1280 · 2xl 1440.** Mobile-first.

| Page | Mobile (<768) | Tablet (768–1024) | Desktop (>1024) |
|------|---------------|-------------------|-----------------|
| **Home** | 1-col stacked; hero 90vh; rails swipe; menu in drawer | 2-col category/cards; rails | Full editorial; mega-menu; multi-col |
| **Shop** | Filters in **bottom-sheet**; 2-col grid; sticky sort bar; load-more | Filters drawer or rail; 3-col | Filter **rail** + 4-col grid |
| **PDP** | Gallery top, panel below; **sticky add-to-cart bar** pinned bottom; details accordion | 2-col (gallery/panel); tabs | Sticky gallery + sticky panel; tabs |
| **Cart** | Items then summary; **sticky checkout bar** | 2-col | Items + sticky summary |
| **Checkout** | 1-col steps; collapsible summary; large tap targets | 1–2 col | Steps + persistent summary |
| **Account** | Tab bar / drawer nav; cards stack | Sidebar + content | Sidebar + content |
| **Nav** | Drawer + optional bottom bar; full-screen search | Condensed bar | Full bar + mega-menu |

Rules: tap targets ≥44px; bottom-anchor primary actions on mobile (add-to-cart, checkout); never hide price/CTA below the fold on PDP mobile; images responsive (`srcset`, AVIF/WebP, lazy below fold, priority hero).

---

## 16. Accessibility Guidelines (WCAG 2.1 AA)

- **Contrast:** body text ≥4.5:1, large text/UI ≥3:1. Verified pairings: ink-900 (#1A1A17) on sand-100 (#F4F0E8) ≈ 13:1; sand-50 (#FAF8F3) on pine-600 (#2C4A3B) ≈ 9:1 (button text); pine-600 on sand-50 ≈ 8:1 (links). ⚠️ Brass on sand is decorative-only — never body text on sand (insufficient); brass text only on pine/ink.
- **Keyboard:** full operability; logical tab order; visible **focus-visible** ring (pine, 2px + offset); Esc closes drawers/dialogs/menus; focus-trap in modals; skip-to-content link.
- **Screen readers:** semantic landmarks (header/nav/main/footer); one h1/page; alt text on all product imagery (use product name); `aria-live` for cart updates, coupon results, async errors; labelled icon buttons (♥ "Add to wishlist", cart count announced).
- **Forms:** `<label>` for every field; errors tied via `aria-describedby`; never color-only error signaling (icon + text); inputs ≥16px to avoid iOS zoom.
- **Media/motion:** `prefers-reduced-motion` disables non-essential animation and carousel autoplay; carousels have pause + manual controls.
- **Targets:** ≥44×44px interactive; adequate spacing.
- **State:** loading/disabled conveyed to AT (`aria-busy`, `aria-disabled`); toasts also persist in an accessible region.
- **i18n-ready:** ◆ Arabic/RTL support (logical properties, mirrored layout) is a major opportunity for the Egyptian market — architect with logical CSS now.

---

## 17. UX Best Practices

- **Reduce friction:** guest browsing + guest cart; auth deferred to checkout; saved addresses; reorder; autofill.
- **Fast purchase lane:** quick-add from cards/PLP, mini-cart, sticky PDP CTA → P5 can buy in ~3 taps.
- **Minimal clicks:** ≤3 taps to any product; sort-views as shortcuts; persistent search.
- **Clear hierarchy:** one primary CTA per view; price + add-to-cart always prominent; eyebrow→headline→body type rhythm.
- **Trust building:** real ratings/sold-count; transparent totals (from API, never guessed); secure-payment framing; COD; clear returns; honest stock ("Only 3 left").
- **Premium perception:** whitespace, restraint, refined motion, no popups-on-load, no countdown gimmicks.
- **Emotional storytelling:** editorial PDP, brand-story beats, scent education, lifestyle imagery.
- **Error empathy:** every API error → human, recoverable copy (stock, coupon, payment). No raw codes.
- **Performance as UX:** skeletons not spinners; optimistic cart; image discipline; cache GETs (the repo's `clientFetch` already memoizes + dedupes).
- **Honesty:** don't render affordances the API can't fulfill (unsupported filters, fake size selectors, social login).

---

## 18. Visual Style Guide

**Mood:** *Botanical apothecary × fashion editorial.* Quiet, warm, expensive. Pine + sand + a whisper of brass.

- **Layouts:** magazine grids, large headlines, full-bleed imagery, asymmetry on editorial pages, strict grid on PLP.
- **Space:** generous sand whitespace is the signature — let products breathe.
- **Type:** high-contrast serif display over clean sans body; tracked uppercase eyebrows.
- **Color use:** sand canvas, pine for ink/CTAs/structure, brass for rare highlights; product photography supplies the color.
- **Imagery:** natural light, soft shadows, bottle-as-subject on sand, lifestyle for story; consistent crops.
- **Surface:** soft warm shadows; subtle glass on sticky nav/drawers; thin hairline rules (sand-300) instead of heavy borders.
- **Don'ts:** no pure black/white, no neon, no harsh drop-shadows, no clutter, no aggressive sales language, no carousels that autoplay fast, no modal-on-load.
- **Two themes:** **Editorial Sand** (default, brand) and **Forest Noir** (optional dark: deep green-black canvas, sand text, brass CTAs).

---

## 19. Design Tokens

Drop-in replacement for the current placeholder palette in `src/app/globals.css`. Keeps the existing variable structure (`--background`, `--primary`, etc.) so components keep working — only values change.

> ⚠️ The current file defines a **purple** primary (`#7f56d9`) and gray neutrals. Replace the `:root` and `.dark` blocks with the below. Primitive scales first, then semantic mapping.

```css
:root {
  /* ---- Primitive: Pine (brand green) ---- */
  --pine-50:  #eef2ef;
  --pine-100: #d6e0da;
  --pine-200: #afc3b7;
  --pine-300: #82a18f;
  --pine-400: #547d67;
  --pine-500: #356048;
  --pine-600: #2c4a3b;   /* brand core — from the logo */
  --pine-700: #243c30;
  --pine-800: #1c2f26;
  --pine-900: #13201a;

  /* ---- Primitive: Sand (warm neutral / canvas) ---- */
  --sand-50:  #faf8f3;
  --sand-100: #f4f0e8;
  --sand-200: #ebe5d9;
  --sand-300: #ddd5c6;   /* ≈ logo background */
  --sand-400: #c9beab;
  --sand-500: #b0a48e;
  --sand-600: #8c816c;

  /* ---- Primitive: Ink (warm charcoal text) ---- */
  --ink-900: #1a1a17;
  --ink-700: #3a3a33;
  --ink-500: #6b6a5e;

  /* ---- Primitive: Brass (luxe accent, sparingly) ---- */
  --brass-400: #c6a56b;
  --brass-500: #b08d57;
  --brass-600: #93733f;

  /* ---- Primitive: Functional ---- */
  --success: #3f7d55;
  --warning: #c08a2d;
  --error:   #b4452f;   /* warm brick — fits palette */
  --info:    #3a6b7a;

  /* ---- Radius / shadow ---- */
  --radius: 0.5rem;
  --shadow-xs: 0 1px 2px rgba(26,26,23,.06);
  --shadow-sm: 0 4px 12px rgba(26,26,23,.06);
  --shadow-md: 0 8px 24px rgba(26,26,23,.08);
  --shadow-lg: 0 24px 48px rgba(26,26,23,.12);

  /* ============ Semantic (Editorial Sand — default) ============ */
  --background: var(--sand-100);
  --foreground: var(--ink-900);

  --card: var(--sand-50);
  --card-foreground: var(--ink-900);
  --popover: var(--sand-50);
  --popover-foreground: var(--ink-900);

  --primary: var(--pine-600);
  --primary-foreground: var(--sand-50);
  --button-primary: var(--pine-600);
  --button-primary-hover: var(--pine-700);

  --secondary: var(--sand-200);
  --secondary-foreground: var(--pine-700);

  --muted: var(--sand-200);
  --muted-foreground: var(--ink-500);

  --accent: var(--brass-500);
  --accent-foreground: var(--sand-50);

  --border: var(--sand-300);
  --input: var(--sand-300);
  --ring: var(--pine-500);

  --destructive: var(--error);
}

.dark {
  /* ============ Semantic (Forest Noir — optional) ============ */
  --background: #10160f;
  --foreground: var(--sand-100);

  --card: #16201a;
  --card-foreground: var(--sand-100);
  --popover: #16201a;
  --popover-foreground: var(--sand-100);

  --primary: var(--pine-300);          /* lighter green for contrast on dark */
  --primary-foreground: var(--pine-900);
  --button-primary: var(--brass-500);  /* brass CTAs read beautifully at night */
  --button-primary-hover: var(--brass-400);

  --secondary: #1d2a22;
  --secondary-foreground: var(--sand-100);

  --muted: #1d2a22;
  --muted-foreground: var(--sand-400);

  --accent: var(--brass-400);
  --accent-foreground: var(--pine-900);

  --border: rgba(244,240,232,.12);
  --input: rgba(244,240,232,.16);
  --ring: var(--pine-300);

  --destructive: #d4674f;
}
```

**Type tokens (to add):**
```css
:root {
  --font-display: "Fraunces", "Cormorant Garamond", Georgia, serif;
  --font-sans: var(--font-geist-sans), "Inter", system-ui, sans-serif;

  --text-display: 4.5rem;   /* 72 */
  --text-h1: 2.75rem;       /* 44 */
  --text-h2: 2.125rem;      /* 34 */
  --text-h3: 1.625rem;      /* 26 */
  --text-h4: 1.25rem;       /* 20 */
  --text-body-lg: 1.125rem; /* 18 */
  --text-body: 1rem;        /* 16 */
  --text-body-sm: .875rem;  /* 14 */
  --text-caption: .75rem;   /* 12 */
  --tracking-eyebrow: 0.16em;
}
```

**Spacing scale (Tailwind already 4px-based):** use `0.5,1,2,3,4,5,6,8,10,12,16,20,24,32` (= 2…128px).

**Token naming:** primitives (`--pine-600`) never used directly in components — components consume **semantic** tokens (`--primary`, `--background`). This lets theme swaps (Sand↔Noir) and future rebrands happen in one place.

---

## 20. Development Handoff Notes

### Architecture alignment (what's already in the repo)
- ✅ Next.js 16 (App Router), Tailwind v4, `next-themes` (theme toggle ready), Sonner (toasts), Lucide (icons), Radix Slot.
- ✅ Data layer exists and is solid: `clientFetch` (client GET cache + dedupe + auth retry) and `serverSideFetch` (SSR, cookies, timeout). Use **`serverSideFetch`** for SSR/SEO pages (Home, PLP, PDP) and **`clientFetch`** for interactive client calls (cart, wishlist, search typeahead).
- ✅ Session/auth utilities (`tokenManager`, `CookiesActions`, encrypted session) exist. ⚠️ **`configureAuth` is not yet wired to an AuthProvider** — build that provider (calls `configureAuth({ refresh, logout })` and `markRefreshPending` on mount) before shipping authed flows.
- ⚠️ **Replace the placeholder purple theme** in `globals.css` with §19 tokens. Add Fraunces via `next/font`.

### Build order (suggested)
1. **Foundations:** tokens (§19), fonts, base components (Button/Input/Badge/Skeleton/Price/Rating), layout (Header/Footer/MegaMenu/Drawer), AuthProvider wiring.
2. **Catalog (SSR):** Home (banners + category + rails), Shop/PLP (filters/sort/pagination, URL state), PDP (gallery, panel, reviews, related).
3. **Commerce (client):** guest cart (local) + cart page + mini-cart, wishlist (local→synced), coupon preview.
4. **Auth + Account:** login/register + **cart/wishlist merge-on-login**, account dashboard/orders/addresses/profile/settings.
5. **Checkout:** address → review → payment → Stripe redirect / COD → success polling.
6. **Static/SEO/polish:** About/Contact/FAQ/legal, 404, metadata, sitemap, motion, a11y pass.

### Data-handling contracts (must-dos)
- **Money:** all prices are **minor units** — divide by 100 for display, multiply for `min_price`/`max_price` queries. Build a `formatEGP(minor)` util. Currency label EGP.
- **Discounts:** show `effective_price`; strike `price`; render sale UI **only when `on_sale === true`**.
- **Totals:** always display the cart/checkout totals **from the API** (`items_total`, `discount_total`, `shipping_fee`, `total_amount`) — never recompute.
- **Stock:** gate add-to-cart and qty max on `quantity`; handle `400` insufficient-stock on add/checkout.
- **Errors:** consume the `CustomError` shape; map field errors under inputs; map known `400/401/403/404/409` to human copy (see §11/§7.8).
- **Payment:** CARD → redirect to `checkout_url`; **never** set paid client-side; success page polls `GET /orders/:id` until `PAID`; handle Stripe cancel return.
- **Auth tokens:** access/refresh from auth responses; refresh rotates the refresh token (store the new one); password change revokes all sessions → force re-login.
- **Guest→user merge:** on login/register, replay local cart via `POST /cart/items` and local wishlist via `POST /wishlist/items` (idempotent), then clear local stores.
- **URL state:** PLP filters/sort/page in the query string (shareable, back-button correct).

### Backend asks (◆ prioritized, all deferrable)
1. **Structured fragrance attributes** — `notes{top,heart,base}`, `concentration`, `volume_ml`, `ingredients`, `gender`, `longevity`, `sillage`. *Highest value:* unlocks the real pyramid, note-discovery, richer cards/filters.
2. **`on_sale` filter** (and ideally `min_rating`) on `GET /products` — for the "On Sale" view and rating filter.
3. **Product variants/sizes** — a variant model (or `volume`/`variant_group`) so one fragrance can offer 30/50/100ml.
4. **Forgot/reset password** endpoint — currently impossible to recover an account.
5. **Newsletter + contact** endpoints — capture + inbound.
6. **Related-products** endpoint — better than "same category" heuristic.
7. **Order tracking detail** (shipment status/ETA) — richer order page.
8. **Site-wide reviews/testimonials** feed — automate the home testimonials section.
9. **Image upload** for avatars/review photos.
10. ◆ **Arabic/RTL** content support — major for the EG market.

### Definition of "page complete"
Implements all documented **states** (loading/empty/error/success), is **responsive** across all breakpoints, passes **WCAG AA** (contrast, keyboard, SR, reduced-motion), uses **semantic tokens** only, consumes the **real API** (no mocked totals/prices), and handles every relevant **API error** with human copy.

---

*End of architecture. Awaiting approval before any production frontend code is written.*
