# Admin Dashboard API

Endpoints the admin dashboard uses. **Every route here requires an `ADMIN` token** unless
noted; a non-admin gets `403`. Conventions (auth, pagination, errors, money, enums) live in
[`api-overview.md`](./api-overview.md).

Admins also use the storefront endpoints in [`api-website.md`](./api-website.md) (login,
profile, browsing). This page covers only the **management** surface.

**Base URL:** `http://localhost:3000/api`

Quick map:

| Area         | Endpoints                                                          |
| ------------ | ----------------------------------------------------------------- |
| Users        | list, change role, activate/deactivate, "delete" (= deactivate)   |
| Categories   | create, update, delete                                            |
| Subcategories| create, update, delete                                            |
| Brands       | create, update, delete                                            |
| Products     | create, update (incl. discounts), delete (soft)                  |
| Banners      | list all, create, update, delete                                 |
| Coupons      | list, create, update, delete                                     |
| Inventory    | stock levels, movement history, adjust stock                      |
| Orders       | list all, change status                                           |
| Reviews      | delete any                                                        |
| Uploads      | upload image(s) to Cloudinary, delete an image                    |

> **Creating the first admin:** register normally, then promote in the DB —
> `UPDATE users SET role = 'ADMIN' WHERE email = 'you@example.com';`

---

## Image uploads

Every image on an entity is uploaded as a **file** (`multipart/form-data`), not a URL string.
The create/update endpoints below that carry images take the file(s) on the same request as the
other fields; the server stores each on Cloudinary and saves the resulting HTTPS URL on the
record — which is what all **read** responses return.

- **Limits:** ≤ 5 MB per image; types `jpeg`, `png`, `webp`, `gif`, `avif`. A product gallery
  holds at most 20 images.
- **Encoding:** send the whole create/update as `multipart/form-data`. Non-string fields still
  work — booleans go as `"true"`/`"false"`, and array/repeatable fields (product `images` files,
  `keep_images`) as repeated parts or a single JSON-array string.
- **Replacing:** on update, a newly uploaded file replaces the current one and the old asset is
  deleted automatically. See **Products** for editing the multi-image gallery.

Per-entity file fields:

| Entity      | File field(s)               | Required on create |
| ----------- | --------------------------- | ------------------ |
| Category    | `image`                     | no                 |
| Subcategory | `image`                     | no                 |
| Brand       | `logo`, `cover_image`       | `cover_image`      |
| Product     | `images` (repeatable, ≤ 20) | no                 |
| Banner      | `image`                     | yes                |

### Standalone upload endpoints

For flows that need an image URL before the record exists (or to pre-upload a product gallery),
upload separately and get a URL back.

- **`POST /uploads/image` · Admin** · `multipart/form-data`; file field `file`, optional text
  field `folder` — one of `products`, `categories`, `subcategories`, `brands`, `banners`, `misc`
  (default `misc`). Returns `{ "url": "https://...", "public_id": "ecommerce/..." }`.
- **`POST /uploads/images` · Admin** · file field `files` (up to 20), same optional `folder`.
  Returns `{ "results": [{ "url", "public_id" }], "urls": ["https://...", ...] }`.
- **`DELETE /uploads` · Admin** · body `{ "public_id": "ecommerce/products/abc" }`. Deletes an
  orphaned asset (entity edits/deletes already clean up their own images). Returns
  `{ "result": "ok" | "not found" }`.

---

## Users

The user object (admin list adds `_count.orders`):
```json
{
  "id": "clx...", "email": "buyer@example.com", "name": "Test Buyer",
  "phone": "01000000000", "image": null, "role": "CUSTOMER",
  "is_active": true, "created_at": "...",
  "_count": { "orders": 3 }
}
```

### `GET /users` · Admin · paginated
All users, newest first, each with their order count. Paginated envelope.

### `PATCH /users/:id/role` · Admin
Body: `{ "role": "ADMIN" }` (`CUSTOMER` | `ADMIN`). Returns the updated user.
`400` if you target **your own** account (can't change your own role).

### `PATCH /users/:id/status` · Admin
Body: `{ "is_active": false }`. Deactivating also revokes the user's refresh token, so they
are locked out once their access token expires. Returns the updated user.
`400` if you target your own account.

### `DELETE /users/:id` · Admin
**Not a hard delete** — it deactivates the account (orders must keep their user reference).
Equivalent to `PATCH /users/:id/status { "is_active": false }`. Returns the deactivated user.
Reactivate with the status endpoint and `"is_active": true`.

---

## Categories

The category object: `{ id, name, slug, image, description, is_active, created_at }`.
(`GET /categories` is **public** — see the website page; it returns nested subcategories +
product counts.)

### `POST /categories` · Admin · `multipart/form-data`
Fields: `name`, `slug`, `description`, `is_active`, plus an optional `image` **file**.
`name` 2–100 chars; `slug` must be **kebab-case** and unique; `image`, `description`,
`is_active` optional. Returns the created category (with the hosted `image` URL). `409` if the
slug already exists.

### `PATCH /categories/:id` · Admin · `multipart/form-data`
Partial update of any create field. Send a new `image` file to replace the current one (the old
image is deleted automatically). Returns the updated category.

### `DELETE /categories/:id` · Admin
**Hard delete.** Subcategories cascade-delete; products in it have `category_id` set to
`null` (not deleted). Returns the deleted category.

---

## Subcategories

The subcategory object: `{ id, name, slug, image, is_active, category_id, created_at }`.
(`GET /subcategories` is **public** — see the website page.)

### `POST /subcategories` · Admin · `multipart/form-data`
Fields: `name`, `slug`, `category_id`, `is_active`, plus an optional `image` **file**.
`slug` kebab-case + unique; `category_id` required. Returns the created subcategory.

### `PATCH /subcategories/:id` · Admin · `multipart/form-data`
Partial update. Send a new `image` file to replace the current one. Returns the updated
subcategory.

### `DELETE /subcategories/:id` · Admin
**Hard delete.** Products in it have `sub_category_id` set to `null`. Returns the deleted row.

---

## Brands

Fragrance houses / product manufacturers that products optionally belong to (powers the
storefront brand filter). The brand response object:
```json
{
  "id": "clx...", "name": "Chanel", "slug": "chanel",
  "logo": "https://...", "cover_image": "https://...",
  "products_count": 12
}
```
(`GET /brands` is **public** — see the website page; it returns only **active** brands with a
product count, ordered by name. There is no separate admin "list including inactive" endpoint —
deactivate/re-enable with `PATCH` and `is_active`.) `logo` is omitted from the response when unset.

### `POST /brands` · Admin · `multipart/form-data`
Fields: `name`, `slug`, `description`, `is_active`, plus image **files** `cover_image` (required)
and `logo` (optional). Required: `name` (2–100), `slug` (**kebab-case**, unique) and the
`cover_image` file. Optional: `logo` file, `description`, `is_active` (default `true`). Returns
the brand response above (with hosted `cover_image`/`logo` URLs). `409` if the slug already
exists; `400` if the `cover_image` file is missing.

> `description` and `is_active` are accepted on write but **not echoed** in the response, which
> is the storefront-facing shape (`id`, `name`, `slug`, `logo`, `cover_image`, `products_count`).

### `PATCH /brands/:id` · Admin · `multipart/form-data`
Partial update of any create field. Send `cover_image` and/or `logo` files to replace them (each
replaced image is deleted automatically). Returns the brand response.

### `DELETE /brands/:id` · Admin
**Hard delete.** Products in the brand keep existing but have their `brand_id` set to `null`
(not deleted). Returns the deleted brand.

---

## Products

Returns the full product object (same shape as the website page). **Note:** `quantity` is
managed only through Inventory — see below. `sold_count` (lifetime units sold, powers the
storefront "best sellers" sort) is also read-only — it's incremented automatically when an
order's sale is realized (CARD: payment succeeds; CASH: order marked `DELIVERED`) and is a
gross figure that refunds do not decrement.

### `POST /products` · Admin · `multipart/form-data`
Send the product fields as form fields and the gallery as repeated `images` **file** parts
(0–20):

- Fields: `name`, `slug`, `description`, `price`, `quantity`, `is_active`, `category_id`,
  `sub_category_id`, `brand_id`, `discount_percent`, `discount_starts_at`, `discount_ends_at`.
- `images` — up to 20 image files, uploaded as the product gallery.

Required: `name` (2–200), `slug` (kebab-case, unique), `price` (int ≥0, minor units),
`quantity` (int ≥0). The rest optional — `category_id`, `sub_category_id` and `brand_id` link
the product to a category, subcategory and brand (send `null` on update to unlink). Returns the
created product (with hosted `images` URLs). `409` on duplicate slug.

**Discounts (per-product sale).** Optional fields put a product on sale:
- `discount_percent` — int **1–100**, percent off `price`. Omit (or send `null` on update) for
  no sale.
- `discount_starts_at` / `discount_ends_at` — optional ISO-8601 timestamps bounding the sale.
  No start = live immediately; no end = no expiry. `400` if `discount_ends_at` ≤
  `discount_starts_at`.

The server computes the live sale price; responses include `effective_price` and `on_sale`
(see the product object on the website page). A scheduled (future) discount is stored but
`on_sale` stays `false` until the window opens. Discount edits go through the normal product
endpoints and are **audited** like any other product change.

### `PATCH /products/:id` · Admin · `multipart/form-data`
Partial update of any create field **except `quantity`** — quantity is intentionally
rejected here so every stock change goes through the audited inventory endpoint. Returns the
updated product. To **end a sale**, send `discount_percent` empty (or `null`).

**Editing the gallery.** The new gallery is `keep_images` (existing image URLs to keep) followed
by any newly uploaded `images` files:
- `keep_images` — repeated parts or one JSON-array string of URLs already on the product that
  should stay. Any current image **not** listed is removed from Cloudinary.
- `images` — new image files to append (the combined result still caps at 20).

Send neither to leave the gallery untouched; send `keep_images` as an empty array with no
`images` files to clear it.

### `DELETE /products/:id` · Admin
**Soft delete** — sets `is_active = false` (order items still reference the product). It
disappears from public listings. Returns the updated product. Re-enable with
`PATCH /products/:id { "is_active": true }`.

---

## Banners

Promotional banners for the storefront. The banner object:
```json
{
  "id": "clx...", "title": "Summer Sale", "subtitle": "Up to 50% off",
  "image": "https://...", "link_url": "/c/summer",
  "placement": "HERO", "sort_order": 0, "is_active": true,
  "created_at": "...", "updated_at": "..."
}
```
(`GET /banners` is **public** and returns only **active** banners — see the website page.)

### `GET /banners/admin` · Admin
**All** banners including inactive ones (so they can be re-enabled and reordered), ordered by
placement then `sort_order`. Returns an **array**.

### `POST /banners` · Admin · `multipart/form-data`
Fields: `title`, `subtitle`, `link_url`, `placement`, `sort_order`, `is_active`, plus a required
`image` **file**. `placement` is `HERO` | `PROMO` | `SIDEBAR` (default `HERO`); `sort_order` int
≥0 (default `0`); `title`, `subtitle`, `link_url` optional. Returns the created banner. `400` if
the `image` file is missing.

### `PATCH /banners/:id` · Admin · `multipart/form-data`
Partial update of any create field. Send a new `image` file to replace the current one. Returns
the updated banner.

### `DELETE /banners/:id` · Admin
**Hard delete** (nothing references a banner). Returns the deleted banner.

---

## Coupons

Cart-level discount codes. The coupon object:
```json
{
  "id": "clx...", "code": "SAVE10", "type": "PERCENT", "value": 10,
  "min_order": 50000, "max_uses": 100, "used_count": 7,
  "starts_at": null, "expires_at": "2026-07-31T23:59:59.000Z",
  "is_active": true, "created_at": "...", "updated_at": "..."
}
```

### `GET /coupons` · Admin
All coupons, newest first. Returns an **array**.

### `POST /coupons` · Admin
Body:
```json
{
  "code": "SAVE10", "type": "PERCENT", "value": 10,
  "min_order": 50000, "max_uses": 100,
  "starts_at": null, "expires_at": "2026-07-31T23:59:59.000Z", "is_active": true
}
```
- `code` — letters/numbers/`-`/`_`, ≤40 chars, **stored uppercased**, unique.
- `type` — `PERCENT` (`value` = 1–100, percent off) or `FIXED` (`value` = minor units off).
- `min_order` — minimum items subtotal (minor units) required to apply; optional.
- `max_uses` — total redemptions allowed across all users; omit for unlimited.
- `starts_at` / `expires_at` — optional ISO-8601 window.

Returns the created coupon. `409` on duplicate code. `400` if a `PERCENT` value is outside
1–100, or `expires_at` ≤ `starts_at`.

### `PATCH /coupons/:id` · Admin
Partial update (the merged `type`/`value`/window is re-validated). Returns the updated coupon.

### `DELETE /coupons/:id` · Admin
**Hard delete.** Returns the deleted coupon.

> **Redemption is atomic** — `used_count` is incremented under a conditional check at
> checkout, so a capped coupon can never be over-redeemed even under concurrent orders.
> Customers preview a code with `POST /coupons/apply` and redeem it by passing `coupon_code`
> to `POST /orders/checkout` (both on the website page).

---

## Inventory

Single owner of all stock changes; every change writes an append-only `StockMovement` row.

### `GET /inventory` · Admin · paginated
Lightweight stock levels, **lowest stock first**. Optional `?low_stock_threshold=5` returns
only products at/below that level — use it for a "needs restock" widget.
Result items:
```json
{ "id": "clx...", "name": "Awesome Shirt", "slug": "awesome-shirt", "quantity": 3, "is_active": true }
```

### `GET /inventory/:product_id/movements` · Admin · paginated
The audit trail for one product, newest first. Paginated envelope **plus** a `product` key:
```json
{
  "count": 5, "next": null, "previous": null,
  "results": [
    { "id": "clx...", "product_id": "clx...", "type": "RESERVATION",
      "quantity": -2, "order_id": "clx...", "reason": null, "created_at": "..." }
  ],
  "product": { "id": "clx...", "name": "Awesome Shirt", "quantity": 23 }
}
```
`type` is one of `RESERVATION` (checkout), `RELEASE` (cancel/refund), `RESTOCK` (admin add),
`ADJUSTMENT` (admin correction). `quantity` is the signed delta (negative = stock out).

### `POST /inventory/:product_id/adjust` · Admin
Body: `{ "quantity_change": 50, "reason": "Restock from supplier" }`.
- `quantity_change` non-zero, −100000..100000. Positive → `RESTOCK`, negative → `ADJUSTMENT`.
- `reason` optional, ≤500 chars.

Never lets stock go negative. Returns the product's new level:
```json
{ "id": "clx...", "name": "Awesome Shirt", "quantity": 73 }
```
`400` if `quantity_change` is `0`, the product is missing, or the change would go negative.

---

## Orders

### `GET /orders/admin/all` · Admin · paginated
**All** orders (every customer), newest first. Same order object as the website page, plus a
trimmed `user`:
```json
{
  "id": "clx...", "status": "PAID", "payment_method": "CARD",
  "items_total": 39998, "discount_total": 4000, "shipping_fee": 0,
  "total_amount": 35998, "currency": "egp", "coupon_code": "SAVE10",
  "items": [ { "name": "Awesome Shirt", "unit_price": 19999, "quantity": 2, "...": "..." } ],
  "payment": { "status": "SUCCEEDED", "amount_cents": 35998, "...": "..." },
  "user": { "id": "clx...", "email": "buyer@example.com", "name": "Test Buyer" }
}
```
> **INSTAPAY orders** also carry `instapay_proof_image` — the URL of the bank-transfer
> screenshot the customer uploaded at checkout. Surface it so the admin can verify the transfer
> before moving the order out of `PENDING`. It's `null` for CARD/CASH.

### `PATCH /orders/:id/status` · Admin
Body: `{ "status": "PROCESSING" }`. Only **valid transitions** are accepted (else `400`).
The allowed graph differs by payment method:

**CARD** (gated on payment; `PENDING → PAID` happens via the Stripe webhook, not here):
```
PENDING    → PAID, CANCELLED
PAID       → PROCESSING, REFUNDED
PROCESSING → SHIPPED, REFUNDED
SHIPPED    → DELIVERED
DELIVERED  → REFUNDED
CANCELLED  → (terminal)
REFUNDED   → (terminal)
```

**CASH** (cash on delivery; admin confirms, money collected on delivery):
```
PENDING    → PROCESSING, CANCELLED
PROCESSING → SHIPPED, CANCELLED
SHIPPED    → DELIVERED
DELIVERED  → REFUNDED
CANCELLED  → (terminal)
REFUNDED   → (terminal)
```

**INSTAPAY** (manual bank transfer) uses the **same transition graph as CASH** above — after the
admin verifies the uploaded `instapay_proof_image`, move it `PENDING → PROCESSING` and fulfil as
normal.

Moving an order to `CANCELLED` automatically releases its reserved stock (idempotent).
Returns the updated order. Drive the dashboard's status dropdown from the row above for the
order's `payment_method` so admins only ever see valid next states.

> Abandoned CARD orders left `PENDING` past `ORDER_PENDING_TTL_MINUTES` are auto-cancelled
> by a background sweep (stock released) — no admin action needed.

---

## Reviews

### `DELETE /reviews/:id` · Admin
Admins can delete **any** review (customers can only delete their own — see the website
page). Recomputes the product's `rating_avg`/`rating_count`. Returns `{ "success": true }`.
