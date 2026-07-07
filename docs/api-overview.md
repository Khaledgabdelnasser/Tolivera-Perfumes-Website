# API Overview — conventions, contracts & recommendations

Shared rules that every endpoint in [`api-website.md`](./api-website.md) (storefront)
and [`api-admin.md`](./api-admin.md) (admin dashboard) follows. Read this first; the
per-endpoint pages only document what is specific to each route.

- **Base URL:** `http://localhost:3000/api`
- **Interactive docs (Swagger):** `http://localhost:3000/docs`
- **Frontend types:** ready-to-copy TypeScript client in [`frontend/api-client.ts`](./frontend/api-client.ts)

---

## 1. Wire format

Everything is **snake_case end-to-end** — request bodies, query params, and responses.
No key conversion happens at the boundary, so the JSON you send/receive matches the
Prisma field names exactly.

## 2. Money

All money is an **integer in minor units** (e.g. `1999` = `19.99`). Never a float.
The default charge currency is **EGP** (`currency: "egp"`), set by `STRIPE_CURRENCY`.
Format on the client: `amount / 100` with the right locale/currency.

## 3. Auth

JWT bearer tokens. Send the access token on every protected request:

```
Authorization: Bearer <access_token>
```

- **access_token** — short-lived (15m). Use it for API calls.
- **refresh_token** — long-lived (7d), rotated on every use, stored only as a hash
  server-side. Use it once to get a new pair, then replace it.
- On `401`, call `POST /auth/refresh` with the refresh token, store the new pair, and
  retry the original request once. If refresh also fails, send the user to login.

Route protection levels (called out per endpoint):

| Marker            | Who can call it                          |
| ----------------- | ---------------------------------------- |
| **Public**        | Anyone, no token                         |
| **Authenticated** | Any logged-in user with a valid token    |
| **Admin**         | Token whose user has `role = "ADMIN"`    |

A non-admin hitting an admin route gets `403 Forbidden`.

## 4. Pagination

Every list endpoint takes `?page=` (default `1`) and `?limit=` (default `20`, max `100`)
and returns this envelope:

```json
{
  "count": 137,
  "next": "http://localhost:3000/api/products?page=3&limit=20",
  "previous": "http://localhost:3000/api/products?page=1&limit=20",
  "results": [ /* the page of items */ ]
}
```

`next`/`previous` are absolute URLs (all other query params preserved) or `null` at the
ends. Follow `next` until it is `null`. Some endpoints add extra keys alongside the
envelope (e.g. inventory movements add `product`).

## 5. Errors

Every failure — validation, auth, not-found, conflict, unexpected — returns the **same
shape**, with the correct HTTP status code:

```json
{
  "status_code": 400,
  "message": "Validation failed",
  "errors": {
    "email": ["email must be an email"],
    "password": ["password must be longer than or equal to 8 characters"]
  },
  "path": "/api/auth/register",
  "timestamp": "2026-06-13T10:00:00.000Z"
}
```

- `errors` is **only present on field validation failures**, keyed by field name. Bind
  these straight to form inputs.
- Other failures omit `errors` and just carry `message`.

Common status codes used across the API:

| Code  | Meaning                                                              |
| ----- | ------------------------------------------------------------------- |
| `400` | Validation failed / bad state (e.g. cart empty, stock too low)      |
| `401` | Missing/invalid/expired token, or wrong credentials                 |
| `403` | Authenticated but not allowed (wrong owner, or not admin)           |
| `404` | Resource not found                                                  |
| `409` | Conflict (e.g. email already registered, product already reviewed)  |

## 6. Enums

| Enum                  | Values                                                                       |
| --------------------- | ---------------------------------------------------------------------------- |
| `Role`                | `CUSTOMER`, `ADMIN`                                                           |
| `OrderStatus`         | `PENDING`, `PAID`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`, `REFUNDED` |
| `PaymentStatus`       | `PENDING`, `SUCCEEDED`, `FAILED`, `REFUNDED`                                  |
| `PaymentMethod`       | `CARD` (Stripe), `CASH` (cash on delivery), `INSTAPAY` (manual bank transfer) |
| `StockMovementType`   | `RESERVATION`, `RELEASE`, `RESTOCK`, `ADJUSTMENT`                             |
| `BannerPlacement`     | `HERO`, `PROMO`, `SIDEBAR`                                                    |
| `CouponType`          | `PERCENT` (value = % off), `FIXED` (value = minor units off)                 |

---

## 7. Recommendations — making the clients more efficient

These are optional but high-leverage. Roughly ordered by payoff.

### For the website (storefront)

1. **Build the home/category UI from one call.** `GET /categories` already returns each
   category with its active `sub_categories` and a `_count.products`. Render nav menus,
   filter sidebars, and "X products" badges from this single response — no extra
   per-category requests.
2. **Drive the cart total from the server, not the client.** `GET /cart` (and every cart
   mutation) returns `items_total`, `discount_total`, `shipping_fee`, `total_amount`
   computed by the same pricing logic checkout uses. `items_total` already reflects each
   product's active sale price, so display these verbatim — the cart preview can never
   disagree with the final charge. Show a product on sale using its `effective_price`
   (with `price` struck through); see the product object on the website page.
3. **Preview coupons before checkout.** `POST /coupons/apply { "code": "SAVE10" }`
   re-prices the user's cart with the code applied and returns the same totals shape (plus
   a `coupon` summary), or a `400` explaining why it can't be used. To actually redeem it,
   pass `coupon_code` in `POST /orders/checkout` — the order records `discount_total` and
   the applied `coupon_code`.
3. **Treat `checkout_url` as the only payment step.** On `POST /orders/checkout` for a
   CARD order, redirect to `checkout_url`. Do **not** mark the order paid client-side —
   it only becomes `PAID` after Stripe calls the webhook. Poll `GET /orders/:id` (or show
   a "payment processing" state) on the success page until `status` flips.
4. **Use product `slug` in URLs.** `GET /products/:idOrSlug` accepts either, so
   `/p/awesome-shirt` works directly and is SEO-friendly.
5. **Refresh proactively.** Access tokens last 15m. Wrap `fetch` so a `401` triggers one
   silent refresh-and-retry (the supplied `api-client.ts` shows the hook point).

### For the admin dashboard

7. **Use the low-stock filter for the dashboard widget.** `GET /inventory?low_stock_threshold=5`
   returns only products at/below the threshold — perfect for a "needs restock" panel
   without pulling the whole catalog.
7. **Respect the order state machine.** `PATCH /orders/:id/status` only accepts valid
   transitions (they differ for CARD vs CASH — see the admin page). Drive the status
   dropdown from the allowed-next-states list so admins never see a rejected transition.
8. **Never write `product.quantity` through the product endpoints.** Stock changes only
   via `POST /inventory/:product_id/adjust`, which writes an audit row. `PATCH /products/:id`
   intentionally rejects `quantity`.
9. **"Deleting" a user is a deactivation, and deleting a product is a soft-delete.** The
   UI should say "Deactivate" — orders keep their references. Reactivate a user with
   `PATCH /users/:id/status { "is_active": true }`.

### Backend opportunities (not yet built — worth considering)

11. **Add a single product-detail aggregate** (e.g. include the first page of reviews in
    `GET /products/:idOrSlug`) to save the storefront a round-trip on the PDP.
11. **Add list-level field selection / a lightweight product card shape.** The product
    list currently returns full product + nested `category`/`sub_category` objects; a
    trimmed card projection would cut payload size on catalog pages.
12. **Expose an admin metrics endpoint** (counts, revenue, orders-by-status). The
    dashboard currently has to page through `orders/admin/all` to compute these.
13. **Add `ETag`/`Cache-Control` on public GETs** (categories, products) so the CDN/browser
    can cache the catalog.
