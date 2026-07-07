/**
 * Backend contract types for the TOLIVERA storefront API.
 *
 * Mirrors `docs/api-website.md` + `docs/api-overview.md`. Everything is
 * snake_case end-to-end (matches the wire format) and all money is an integer
 * in **minor units** (e.g. `19999` = `199.99`). Keep in sync with the backend.
 */

// ---------------------------------------------------------------------------
// Envelopes & shared shapes
// ---------------------------------------------------------------------------

/** Every paginated list endpoint returns this envelope. */
export interface Paginated<T> {
  count: number;
  /** Absolute URL of the next page, or `null` at the end. */
  next: string | null;
  previous: string | null;
  results: T[];
}

/** Success shape of a `{ success: true }` mutation. */
export interface SuccessResponse {
  success: boolean;
}

// ---------------------------------------------------------------------------
// Enums (string unions — matches the wire values exactly)
// ---------------------------------------------------------------------------

export type Role = "CUSTOMER" | "ADMIN";

export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

export type PaymentStatus = "PENDING" | "SUCCEEDED" | "FAILED" | "REFUNDED";

export type PaymentMethod = "CARD" | "CASH" | "INSTAPAY";

export type BannerPlacement = "HERO" | "PROMO" | "SIDEBAR";

export type CouponType = "PERCENT" | "FIXED";

/** Product sort options (the `sort` query param on `GET /products`). */
export type ProductSort =
  | "new_arrivals"
  | "recommended"
  | "best_sellers"
  | "you_may_like"
  | "price_asc"
  | "price_desc";

// ---------------------------------------------------------------------------
// Auth / user
// ---------------------------------------------------------------------------

/** The public user object — never carries the password. */
export interface PublicUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  phone?: string | null;
  image?: string | null;
  is_active?: boolean;
  created_at?: string;
}

/**
 * The full auth response from register / login / refresh. Persisted server-side
 * in the encrypted session cookie; only `access_token` + `user` reach the client.
 */
export interface UserSession {
  access_token: string;
  refresh_token: string;
  user: PublicUser;
}

// ---------------------------------------------------------------------------
// Catalog
// ---------------------------------------------------------------------------

export interface SubCategory {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  is_active: boolean;
  category_id: string;
  created_at: string;
  _count?: { products: number };
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  description: string | null;
  is_active: boolean;
  created_at: string;
  sub_categories?: SubCategory[];
  _count?: { products: number };
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  cover_image?: string | null;
  products_count?: number;
}

/**
 * The product object (list + detail). `price` is the regular ("was") price in
 * minor units; gate sale UI on `on_sale` and display `effective_price`.
 */
export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  /** Regular price, minor units. */
  price: number;
  currency: string;
  discount_percent: number | null;
  discount_starts_at: string | null;
  discount_ends_at: string | null;
  /** What the customer actually pays right now (minor units). */
  effective_price: number;
  on_sale: boolean;
  quantity: number;
  is_active: boolean;
  images: string[];
  category_id: string | null;
  sub_category_id: string | null;
  brand_id: string | null;
  rating_avg: number;
  rating_count: number;
  sold_count: number;
  created_at: string;
  updated_at: string;
  category: Category | null;
  sub_category: SubCategory | null;
  brand: Brand | null;
  /** Size variants, when the product has them (each with its own price + stock). */
  variants?: ProductVariant[];
}

/** A size variant of a product — its own price and stock. */
export interface ProductVariant {
  id: string;
  product_id: string;
  size: string;
  quantity: number;
  price: number;
  is_active: boolean;
  effective_price: number;
  on_sale: boolean;
  created_at: string;
  updated_at: string;
}

export interface Banner {
  id: string;
  title: string | null;
  subtitle: string | null;
  image: string;
  link_url: string | null;
  placement: BannerPlacement;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------

export interface Review {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  updated_at: string;
  user?: Pick<PublicUser, "id" | "name" | "image">;
}

// ---------------------------------------------------------------------------
// Cart
// ---------------------------------------------------------------------------

export interface CartItem {
  id: string;
  cart_id: string;
  product_id: string;
  quantity: number;
  /** Price actually charged per unit (sale price when on sale), minor units. */
  unit_price: number;
  /** Struck-through "was" price, or `null` when not on sale. */
  original_price: number | null;
  discount_percent: number | null;
  line_total: number;
  product: Product;
  /** Selected size label, when chosen on the PDP (guest cart only — the backend has no variants). */
  size?: string | null;
}

export interface Cart {
  id: string;
  user_id: string;
  updated_at: string;
  items: CartItem[];
  items_total: number;
  /** Cart-level coupon discount (0 on the plain cart). */
  discount_total: number;
  shipping_fee: number;
  total_amount: number;
}

// ---------------------------------------------------------------------------
// Wishlist / recently viewed
// ---------------------------------------------------------------------------

export interface WishlistItem {
  id: string;
  user_id: string;
  product_id: string;
  created_at: string;
  product: Product;
}

export interface RecentlyViewedItem {
  id: string;
  user_id: string;
  product_id: string;
  viewed_at: string;
  product: Product;
}

// ---------------------------------------------------------------------------
// Addresses / coupons / orders
// ---------------------------------------------------------------------------

export interface Address {
  id: string;
  user_id: string;
  label: string | null;
  full_name: string;
  phone: string;
  street: string;
  city: string;
  state: string | null;
  postal_code: string;
  country: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface CouponSummary {
  code: string;
  type: CouponType;
  value: number;
}

/** Response of `POST /coupons/apply` — cart totals re-priced with the code. */
export interface CouponPreview {
  coupon: CouponSummary;
  items_total: number;
  discount_total: number;
  shipping_fee: number;
  total_amount: number;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  name: string;
  unit_price: number;
  quantity: number;
}

export interface Payment {
  id: string;
  order_id: string;
  stripe_checkout_session_id: string | null;
  stripe_payment_intent_id: string | null;
  status: PaymentStatus;
  amount_cents: number;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  user_id: string;
  status: OrderStatus;
  payment_method: PaymentMethod;
  items_total: number;
  shipping_fee: number;
  discount_total: number;
  total_amount: number;
  currency: string;
  coupon_id: string | null;
  coupon_code: string | null;
  shipping_name: string;
  shipping_phone: string;
  shipping_street: string;
  shipping_city: string;
  shipping_state: string | null;
  shipping_postal_code: string;
  shipping_country: string;
  instapay_proof_image?: string | null;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
  payment: Payment | null;
}

/** Response of `POST /orders/checkout`. */
export interface CheckoutResponse {
  order: Order;
  /** Stripe-hosted payment URL (CARD), or `null` for CASH/INSTAPAY. */
  checkout_url: string | null;
}
