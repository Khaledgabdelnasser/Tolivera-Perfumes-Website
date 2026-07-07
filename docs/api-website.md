# Website API — storefront (customer-facing)

Endpoints the public website / customer app uses. Conventions (auth, pagination, errors,
money, enums) live in [`api-overview.md`](./api-overview.md) — this page only documents
each route's method, access level, inputs, and **response shape**.

**Base URL:** `http://localhost:3000/api`

Quick map:

| Area        | Endpoints                                                            |
| ----------- | ------------------------------------------------------------------- |
| Auth        | register, login, refresh, logout                                    |
| Account     | get/update profile, change password                                 |
| Addresses   | list, create, update, set default, delete                           |
| Catalog     | categories, subcategories, brands, products (list + detail)         |
| Banners     | list (optionally by placement)                                      |
| Reviews     | list for product, create, update own, delete own                   |
| Cart        | get, add item, update item, remove item, clear                      |
| Wishlist    | list, ids, add, remove, clear                                       |
| Recently viewed | track a view, list, remove, clear                               |
| Coupons     | apply (preview a code against the cart)                             |
| Orders      | checkout (coupon / InstaPay proof), list mine, get one             |
| Uploads     | InstaPay transfer-proof image (for checkout)                       |

---

## Auth

### `POST /auth/register` · Public
Body:
```json
{ "email": "buyer@example.com", "password": "password123", "name": "Test Buyer" }
```
`password` 8–72 chars, `name` 2–100 chars. Response **201** — also creates an empty cart:
```json
{
  "access_token": "eyJ...",
  "refresh_token": "eyJ...",
  "user": { "id": "clx...", "email": "buyer@example.com", "name": "Test Buyer", "role": "CUSTOMER" }
}
```
`409` if the email is already registered.

### `POST /auth/login` · Public
Body: `{ "email": "...", "password": "..." }`. Response **200**: same token shape as register.
`401` on wrong credentials or a deactivated account.

### `POST /auth/refresh` · Public
Body: `{ "refresh_token": "eyJ..." }`. Response **200**: a **new** token pair (the old refresh
token is now invalid — store the new one). `401` if the refresh token is invalid/expired.

### `POST /auth/logout` · Authenticated
No body. Revokes the stored refresh token. Response **200**: `{ "success": true }`.

---

## Account

The user object returned by `/users/me` (never includes the password):
```json
{
  "id": "clx...", "email": "buyer@example.com", "name": "Test Buyer",
  "phone": "01000000000", "image": null, "role": "CUSTOMER",
  "is_active": true, "created_at": "2026-06-13T10:00:00.000Z"
}
```

### `GET /users/me` · Authenticated
Returns the current user object above.

### `PATCH /users/me` · Authenticated
Body (all optional): `{ "name": "New Name", "phone": "0100...", "image": "https://..." }`.
Returns the updated user object.

### `PATCH /users/me/password` · Authenticated
Body: `{ "current_password": "...", "new_password": "..." }` (`new_password` 8–72 chars).
Response: `{ "success": true }`. Logs the user out everywhere (all refresh tokens revoked) —
re-login after. `401` if `current_password` is wrong.

---

## Addresses

The address object:
```json
{
  "id": "clx...", "user_id": "clx...", "label": "Home",
  "full_name": "Test Buyer", "phone": "01000000000",
  "street": "123 Tahrir St", "city": "Cairo", "state": "Cairo",
  "postal_code": "11511", "country": "EG",
  "is_default": true,
  "created_at": "2026-06-13T10:00:00.000Z", "updated_at": "2026-06-13T10:00:00.000Z"
}
```

### `GET /addresses` · Authenticated
Returns an **array** (not paginated) of the user's addresses, default first, then newest.

### `POST /addresses` · Authenticated
Body — required: `full_name`, `phone`, `street`, `city`, `postal_code`, `country`;
optional: `label`, `state`, `is_default`. The **first** address a user adds always becomes
the default. Returns the created address.

### `PATCH /addresses/:id` · Authenticated
Partial update (any of the create fields). Setting `is_default: true` clears the flag on
the user's other addresses. Returns the updated address. `403` if it isn't the caller's.

### `PATCH /addresses/:id/default` · Authenticated
Makes this address the default (clears the others). Returns the updated address.

### `DELETE /addresses/:id` · Authenticated
Response: `{ "success": true }`. `404`/`403` if missing or not owned.

---

## Catalog — Categories

### `GET /categories` · Public
Returns an **array** of active categories, each with its active subcategories and a product
count — enough to build nav menus and filter sidebars in one call:
```json
[
  {
    "id": "clx...", "name": "Electronics", "slug": "electronics",
    "image": null, "description": null, "is_active": true,
    "created_at": "2026-06-13T10:00:00.000Z",
    "sub_categories": [
      { "id": "clx...", "name": "Phones", "slug": "phones", "image": null,
        "is_active": true, "category_id": "clx...", "created_at": "..." }
    ],
    "_count": { "products": 42 }
  }
]
```

## Catalog — Subcategories

### `GET /subcategories` · Public
Optional `?category_id=clx...` to filter. Returns an **array** of active subcategories, each
with a `_count.products`:
```json
[
  { "id": "clx...", "name": "Phones", "slug": "phones", "image": null,
    "is_active": true, "category_id": "clx...", "created_at": "...",
    "_count": { "products": 18 } }
]
```

## Catalog — Brands

Fragrance houses / manufacturers that products can belong to — powers the brand filter and
"shop by brand" pages.

### `GET /brands` · Public
Returns an **array** of active brands, ordered by name, each with a product count. Cacheable
(short TTL). `logo` is **omitted** when the brand has none:
```json
[
  {
    "id": "clx...", "name": "Chanel", "slug": "chanel",
    "logo": "https://...", "cover_image": "https://...",
    "products_count": 12
  }
]
```
`products_count` counts all of the brand's products. Filter the catalog to one brand with
`GET /products?brand_id=<id>` (below).

## Catalog — Products

The product object (returned by list and detail, with nested category/subcategory/brand):
```json
{
  "id": "clx...", "name": "Awesome Shirt", "slug": "awesome-shirt",
  "description": "100% cotton", "price": 19999, "currency": "egp",
  "discount_percent": 25, "discount_starts_at": null, "discount_ends_at": "2026-07-31T23:59:59.000Z",
  "effective_price": 14999, "on_sale": true,
  "quantity": 25, "is_active": true, "images": ["https://..."],
  "category_id": "clx...", "sub_category_id": "clx...", "brand_id": "clx...",
  "rating_avg": 4.5, "rating_count": 12, "sold_count": 340,
  "created_at": "...", "updated_at": "...",
  "category":     { "id": "clx...", "name": "Apparel", "slug": "apparel", "...": "..." },
  "sub_category": { "id": "clx...", "name": "Shirts",  "slug": "shirts",  "...": "..." },
  "brand":        { "id": "clx...", "name": "Chanel",  "slug": "chanel",  "...": "..." }
}
```
> `price` is minor units (`19999` = `199.99 EGP`). `rating_avg`/`rating_count`/`sold_count`
> are denormalized — read them directly, no need to compute from reviews/orders.
> `category`, `sub_category` and `brand` are the nested lookups — each (and its `*_id`) is
> `null` when unset (e.g. `brand`/`brand_id` are `null` for an unbranded product).
>
> **Discounts:** `price` is always the regular ("was") price. Use the two **computed** fields
> for display: when a sale is active, `on_sale` is `true` and `effective_price` is what the
> customer actually pays (and what the cart/checkout charge); show `effective_price` with
> `price` struck through. When not on sale, `on_sale` is `false` and `effective_price === price`.
> The raw `discount_percent` / `discount_starts_at` / `discount_ends_at` are the admin's schedule
> and may be set for a **future** sale that isn't live yet — so always gate the UI on `on_sale`,
> not on `discount_percent` alone.

**Sort options** (the `sort` query param) — all global, no login required:

| Value           | Label shown to users   | Orders by                                              |
| --------------- | ---------------------- | ----------------------------------------------------- |
| `new_arrivals`  | New arrivals (default) | Newest first (`created_at`)                            |
| `recommended`   | Recommended for you    | Highest rating, then most-rated (`rating_avg`, `rating_count`) |
| `best_sellers`  | Best sellers           | Most units sold (`sold_count`)                        |
| `you_may_like`  | You may like           | Most reviewed, newest as tiebreak (`rating_count`, `created_at`) |
| `price_asc`     | Price: low to high     | `price` ascending                                     |
| `price_desc`    | Price: high to low     | `price` descending                                    |

### `GET /products` · Public · paginated
Query params (all optional):

| Param             | Type   | Notes                                                       |
| ----------------- | ------ | ----------------------------------------------------------- |
| `search`          | string | Matches name or description (case-insensitive)              |
| `category_id`     | string | Filter by category                                          |
| `sub_category_id` | string | Filter by subcategory                                       |
| `brand_id`        | string | Filter by brand                                             |
| `min_price`       | int    | Minor units                                                 |
| `max_price`       | int    | Minor units                                                 |
| `sort`            | enum   | `new_arrivals` (default), `recommended`, `best_sellers`, `you_may_like`, `price_asc`, `price_desc` |
| `page`, `limit`   | int    | Pagination                                                  |

Only active products are returned. Response is the paginated envelope of product objects.

### `GET /products/:idOrSlug` · Public
Accepts an **id or a slug** — use the slug for clean URLs. Returns one product object.
`404` if not found or inactive.

---

## Banners

Admin-managed promotional banners for the storefront (hero carousel, promo strips, sidebar).

### `GET /banners` · Public
Returns an **array** of **active** banners, ordered by placement then `sort_order`. Optional
`?placement=HERO` (or `PROMO` / `SIDEBAR`) to fetch one slot. Cacheable (short TTL).
```json
[
  {
    "id": "clx...", "title": "Summer Sale", "subtitle": "Up to 50% off",
    "image": "https://...", "link_url": "/c/summer",
    "placement": "HERO", "sort_order": 0, "is_active": true,
    "created_at": "...", "updated_at": "..."
  }
]
```
`title`, `subtitle`, `link_url` may be `null`. `link_url` is wherever a click should go (a
product, category, or external campaign page). `placement` is one of `HERO`, `PROMO`, `SIDEBAR`.

---

## Reviews

The review object (list includes a trimmed author):
```json
{
  "id": "clx...", "product_id": "clx...", "user_id": "clx...",
  "rating": 5, "comment": "Great!",
  "created_at": "...", "updated_at": "...",
  "user": { "id": "clx...", "name": "Test Buyer", "image": null }
}
```

### `GET /products/:product_id/reviews` · Public · paginated
Paginated envelope of reviews, newest first.

### `POST /products/:product_id/reviews` · Authenticated
Body: `{ "rating": 5, "comment": "Great!" }` (`rating` 1–5, `comment` optional, ≤2000 chars).
Returns the created review (without the nested `user`). Recomputes the product's rating.
`409` if the user already reviewed this product (one review per user per product).

### `PATCH /reviews/:id` · Authenticated (own review)
Body: partial `{ "rating": 4, "comment": "..." }`. Returns the updated review. `403` if not
the author.

### `DELETE /reviews/:id` · Authenticated (own review)
Response: `{ "success": true }`. (Admins can also delete any review — see the admin page.)

---

## Cart

The cart object (returned by **every** cart endpoint, including mutations):
```json
{
  "id": "clx...", "user_id": "clx...", "updated_at": "...",
  "items": [
    {
      "id": "clx...", "cart_id": "clx...", "product_id": "clx...", "quantity": 2,
      "unit_price": 14999, "original_price": 19999, "discount_percent": 25, "line_total": 29998,
      "product": { "id": "clx...", "name": "Awesome Shirt", "price": 19999, "...": "..." }
    }
  ],
  "items_total": 29998,
  "discount_total": 0,
  "shipping_fee": 3000,
  "total_amount": 32998
}
```
> The totals are computed by the same pricing logic as checkout — display them directly so
> the cart preview matches the final charge.
> - Each item carries its resolved line pricing: `unit_price` is the price actually charged
>   per unit (the sale price when on sale), `line_total` = `unit_price × quantity`. When the
>   product is on sale, `original_price` is the struck-through "was" price and `discount_percent`
>   is the percent off; both are `null` when not on sale. (The nested `product` keeps the raw
>   fields.)
> - `items_total` already sums the discounted line totals. `discount_total` here is the
>   **cart-level coupon** discount and is `0` on the plain cart — preview a coupon with
>   `POST /coupons/apply` and apply it at checkout.

### `GET /cart` · Authenticated
Returns the cart object (creates an empty cart on first access).

### `POST /cart/items` · Authenticated
Body: `{ "product_id": "clx...", "quantity": 1 }` (`quantity` 1–999). Adds, or increments if
already in the cart. Returns the **full updated cart**. `400` if stock is insufficient,
`404` if the product is missing/inactive.

### `PATCH /cart/items/:product_id` · Authenticated
Body: `{ "quantity": 3 }` (0–999; **`0` removes the item**). Sets the absolute quantity.
Returns the full updated cart. `400` if stock is insufficient.

### `DELETE /cart/items/:product_id` · Authenticated
Removes one line. Returns the full updated cart.

### `DELETE /cart` · Authenticated
Clears all items. Returns the (now empty) cart object.

---

## Wishlist

A user's saved products ("favourites"). All routes are scoped to the current user.

The wishlist item:
```json
{
  "id": "clx...", "user_id": "clx...", "product_id": "clx...", "created_at": "...",
  "product": { "id": "clx...", "name": "Awesome Shirt", "price": 19999, "...": "..." }
}
```

### `GET /wishlist` · Authenticated · paginated
Paginated envelope of wishlist items, **newest first**, each with the full nested `product`.

### `GET /wishlist/ids` · Authenticated
A plain **array of `product_id` strings** — fetch this once to mark filled/empty hearts on
product cards without pulling full products:
```json
["clx_prod_1", "clx_prod_2"]
```

### `POST /wishlist/items` · Authenticated
Body: `{ "product_id": "clx..." }`. **Idempotent** — re-adding an already-saved product is a
no-op (no error). Returns the updated wishlist (first page, same paginated envelope as
`GET /wishlist`). `404` if the product is missing or inactive. (No stock check — saving an
out-of-stock item is allowed.)

### `DELETE /wishlist/items/:product_id` · Authenticated
Removes one product. Returns the updated wishlist. A no-op if it wasn't saved.

### `DELETE /wishlist` · Authenticated
Clears the whole wishlist. Returns the (now empty) wishlist envelope.

---

## Recently viewed

A per-user history of the products a customer has recently viewed — powers a "recently
viewed" carousel. All routes are scoped to the current user. The list is **bounded**: only
the 50 most recently viewed products are kept per user; older entries are dropped automatically.

The recently-viewed item:
```json
{
  "id": "clx...", "user_id": "clx...", "product_id": "clx...", "viewed_at": "...",
  "product": { "id": "clx...", "name": "Awesome Shirt", "price": 19999, "...": "..." }
}
```

### `POST /recently-viewed` · Authenticated
Record that the user viewed a product. Body: `{ "product_id": "clx..." }`. **Idempotent** —
viewing an already-tracked product is a no-op except it bumps the product to the top
(`viewed_at` is refreshed to now), so the list never holds duplicates. Returns the tracked
item (lightweight, no nested `product`) — this fires on every product view, so it does **not**
return the full list the way `POST /wishlist/items` does. `404` if the product is missing or
inactive.

### `GET /recently-viewed` · Authenticated · paginated
Paginated envelope of recently-viewed items, **most recently viewed first**, each with the
full nested `product`.

### `DELETE /recently-viewed/:product_id` · Authenticated
Removes one product from the history. A no-op if it wasn't tracked.

### `DELETE /recently-viewed` · Authenticated
Clears the whole recently-viewed history.

---

## Coupons

### `POST /coupons/apply` · Authenticated
Preview a discount **code** against the user's current cart **before** checkout. Body:
```json
{ "code": "SAVE10" }
```
Codes are case-insensitive. Returns the cart totals recomputed with the coupon applied:
```json
{
  "coupon": { "code": "SAVE10", "type": "PERCENT", "value": 10 },
  "items_total": 39998,
  "discount_total": 4000,
  "shipping_fee": 3000,
  "total_amount": 38998
}
```
> `discount_total` is the coupon's effect on `items_total`; `total_amount` =
> `items_total − discount_total + shipping_fee` (shipping is recomputed on the discounted
> subtotal, so a coupon can affect a free-shipping threshold).

`400` if the cart is empty, or the code is invalid/inactive, not started yet, expired, has
hit its usage limit, or the cart subtotal is below the coupon's minimum order. **This is a
preview only** — to actually redeem the coupon, pass `coupon_code` to `POST /orders/checkout`.

---

## Orders

The order object (returned by list/detail; `payment` is `null` for CASH orders):
```json
{
  "id": "clx...", "user_id": "clx...",
  "status": "PENDING", "payment_method": "CARD",
  "items_total": 39998, "shipping_fee": 3000, "discount_total": 4000, "total_amount": 38998,
  "currency": "egp", "coupon_id": "clx...", "coupon_code": "SAVE10",
  "shipping_name": "Test Buyer", "shipping_phone": "01000000000",
  "shipping_street": "123 Tahrir St", "shipping_city": "Cairo", "shipping_state": "Cairo",
  "shipping_postal_code": "11511", "shipping_country": "EG",
  "created_at": "...", "updated_at": "...",
  "items": [
    { "id": "clx...", "order_id": "clx...", "product_id": "clx...",
      "name": "Awesome Shirt", "unit_price": 19999, "quantity": 2 }
  ],
  "payment": {
    "id": "clx...", "order_id": "clx...",
    "stripe_checkout_session_id": "cs_test_...", "stripe_payment_intent_id": null,
    "status": "PENDING", "amount_cents": 38998, "currency": "egp",
    "created_at": "...", "updated_at": "..."
  }
}
```
> Shipping fields are a **snapshot** taken at checkout — addresses can change later, the
> order keeps what was shipped to. Same for order item `name`/`unit_price` (where `unit_price`
> is the price actually charged, i.e. the product's sale price if it was on sale).
> `discount_total` is the applied **coupon** discount (per-product sale prices are already in
> `items_total`); `total_amount` = `items_total − discount_total + shipping_fee`.
> `coupon_id`/`coupon_code` are `null` when no coupon was used. An **INSTAPAY** order also
> carries `instapay_proof_image` (the uploaded transfer-screenshot URL); it's `null` for
> CARD/CASH.

### `POST /orders/checkout` · Authenticated
Creates an order from the user's cart. Body:
```json
{ "address_id": "clx...", "payment_method": "CARD", "coupon_code": "SAVE10" }
```
`payment_method` is optional and defaults to `CARD` (`CARD` | `CASH` | `INSTAPAY`).
`coupon_code` is optional — when given, it's validated and redeemed atomically as part of the
order (so a capped coupon can't be over-used), and the order records `discount_total` +
`coupon_code`. Atomically: creates the order, reserves stock, clears the cart, redeems the
coupon, and (for CARD) creates a `PENDING` payment.

For **INSTAPAY**, also send `instapay_proof_image` — the URL of the transfer screenshot the
customer uploaded (see the upload endpoint below). It is **required** for INSTAPAY and ignored
for CARD/CASH:
```json
{ "address_id": "clx...", "payment_method": "INSTAPAY", "instapay_proof_image": "https://res.cloudinary.com/.../instapay/abc.jpg" }
```

Response:
```json
{ "order": { /* order object above, with items */ }, "checkout_url": "https://checkout.stripe.com/c/pay/cs_test_..." }
```
- **CARD** → redirect the customer to `checkout_url` (the Stripe-hosted payment page). The
  order becomes `PAID` only after Stripe's webhook fires — **never** mark it paid client-side.
- **CASH** (cash on delivery) → `checkout_url` is `null`; the order is placed as `PENDING`
  awaiting admin confirmation.
- **INSTAPAY** (manual bank transfer) → `checkout_url` is `null`; the order is `PENDING` with
  the uploaded `instapay_proof_image` attached, awaiting an admin to verify the transfer before
  fulfilling.

Errors: `400` if the cart is empty, an item is inactive, stock is insufficient, the
`coupon_code` is invalid/expired/maxed-out/below its minimum order, `instapay_proof_image` is
missing for an INSTAPAY order, or (CARD only) the total is below the minimum payable amount;
`403`/`404` if the address isn't the caller's.

### `POST /uploads/instapay-proof` · Authenticated · `multipart/form-data`
Upload the InstaPay bank-transfer screenshot **before** checkout, then pass the returned `url`
as `instapay_proof_image` above. Any logged-in user may call it. File field `file`; ≤ 5 MB;
types `jpeg`, `png`, `webp`, `gif`, `avif`. Returns:
```json
{ "url": "https://res.cloudinary.com/.../instapay/abc.jpg", "public_id": "ecommerce/instapay/abc" }
```

### `GET /orders` · Authenticated · paginated
The caller's own orders, newest first. Paginated envelope of order objects.

### `GET /orders/:id` · Authenticated
One order (must be the caller's, else `403`). Returns the order object with `items` + `payment`.

> **Payment** is handled entirely by Stripe + the webhook (`POST /payments/webhook`, server
> only — not called by the website). On the success page, poll `GET /orders/:id` until
> `status` becomes `PAID`.
