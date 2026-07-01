/**
 * Types mirroring the storefront API (see `docs/ux-ui-architecture.md` and the
 * backend `api-website.md`). Money fields are integer **minor units**
 * (e.g. `19999` = 199.99 EGP).
 */

export type UserRole = "CUSTOMER" | "ADMIN";

/** The user object returned by `/users/me` and nested in auth responses. */
export interface PublicUser {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  image?: string | null;
  role: UserRole;
  is_active?: boolean;
  created_at?: string;
}

/** What auth responses (`register`/`login`/`refresh`) return and what we encrypt into the session cookie. */
export interface UserSession {
  access_token: string;
  refresh_token: string;
  user: PublicUser;
}

export interface SubCategory {
  id: string;
  name: string;
  slug: string;
  image?: string | null;
  is_active: boolean;
  category_id: string;
  created_at?: string;
  _count?: { products: number };
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image?: string | null;
  description?: string | null;
  is_active: boolean;
  created_at?: string;
  sub_categories?: SubCategory[];
  _count?: { products: number };
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  /** Regular ("was") price in minor units. */
  price: number;
  currency: string;
  discount_percent?: number | null;
  discount_starts_at?: string | null;
  discount_ends_at?: string | null;
  /** What the customer actually pays (sale price when `on_sale`), minor units. */
  effective_price: number;
  on_sale: boolean;
  /** Stock count — gate add-to-cart and qty on this. */
  quantity: number;
  is_active: boolean;
  images: string[];
  category_id: string;
  sub_category_id?: string | null;
  rating_avg: number;
  rating_count: number;
  sold_count: number;
  created_at?: string;
  updated_at?: string;
  category?: Category;
  sub_category?: SubCategory;
  /** Derived client-side (not from the API): recently created — see catalog.ts. */
  isNew?: boolean;
}

export interface Banner {
  id: string;
  title?: string | null;
  subtitle?: string | null;
  image: string;
  link_url?: string | null;
  placement: "HERO" | "PROMO" | "SIDEBAR";
  sort_order: number;
  is_active: boolean;
}

/** A fragrance house/brand (see `/brands`). Wire shape is snake_case. */
export interface Brand {
  id: string;
  name: string;
  slug: string;
  /** Optional logo mark (used for the logo-forward card variant). */
  logo?: string | null;
  /** Hero / campaign image used as the card background. */
  cover_image: string;
  /** Number of products carried under this brand. */
  products_count: number;
}

export interface ReviewAuthor {
  id: string;
  name: string;
  image?: string | null;
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string;
  rating: number; // 1–5
  comment?: string | null;
  created_at: string;
  updated_at?: string;
  user?: ReviewAuthor;
}

export interface CartItem {
  id: string;
  cart_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  original_price?: number | null;
  discount_percent?: number | null;
  line_total: number;
  product: Product;
}

export interface Cart {
  id: string;
  user_id: string;
  updated_at?: string;
  items: CartItem[];
  items_total: number;
  discount_total: number;
  shipping_fee: number;
  total_amount: number;
}

export interface Address {
  id: string;
  user_id: string;
  label?: string | null;
  full_name: string;
  phone: string;
  street: string;
  city: string;
  state?: string | null;
  postal_code: string;
  country: string;
  is_default: boolean;
  created_at?: string;
  updated_at?: string;
}

export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentMethod = "CARD" | "CASH";

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  name: string;
  unit_price: number;
  quantity: number;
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
  coupon_id?: string | null;
  coupon_code?: string | null;
  shipping_name: string;
  shipping_phone: string;
  shipping_street: string;
  shipping_city: string;
  shipping_state?: string | null;
  shipping_postal_code: string;
  shipping_country: string;
  created_at?: string;
  updated_at?: string;
  items: OrderItem[];
  payment?: unknown | null;
}

/**
 * Paginated envelope. The exact shape lives in the backend `api-overview.md`
 * (not bundled here) — `meta` is provisional; confirm field names before
 * consuming pagination UI.
 */
export interface Paginated<T> {
  data: T[];
  meta?: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}
