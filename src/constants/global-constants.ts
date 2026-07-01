import type { CookieSetting } from "@/lib/types";

export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

// Secret used to derive the AES-256-GCM key for session-cookie encryption.
// Server-only — must NOT be prefixed with NEXT_PUBLIC_ or it would leak to the
// client bundle. `authSession` throws a clear error if this is unset.
export const secretKey = process.env.NEXT_NODE_FORGE_SECRET_KEY;

// Default cookie options for the encrypted session cookie. `secure` is only
// enabled in production so local HTTP development still works.
export const SESSION_EXPIRED_TIME: CookieSetting = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 60 * 24 * 7, // 7 days
};

// main routes for the application
export enum pageRoutes {
  HOME = "/",
  SHOP = "/shop",
  BRANDS = "/brands",
  LOGIN = "/login",
  SIGNUP = "/register",
  CONTACT_US = "/contact-us",
  ABOUT_US = "/about-us",
  // Wishlist is a top-level route like the cart (guest-accessible shopping
  // tool, reached from the header ♡). It still shows the account sidebar.
  WISHLIST = "/wishlist",
  CART = "/cart",
  CHECKOUT = "/checkout",
  // Account management is nested under /profile/* (the src/app/profile segment).
  // ACCOUNT is the hub (the overview page at /profile).
  ACCOUNT = "/profile",
  ORDERS = "/profile/orders",
  ADDRESSES = "/profile/addresses",
  SETTINGS = "/profile/settings",
  FAQ = "/faq",
  SHIPPING_RETURNS = "/shipping-returns",
  PRIVACY = "/privacy",
  TERMS = "/terms",
}

// Product list sort options — mirror the API's `sort` query param.
export const SORT_OPTIONS = [
  { value: "new_arrivals", label: "New arrivals" },
  { value: "recommended", label: "Recommended for you" },
  { value: "best_sellers", label: "Best sellers" },
  { value: "you_may_like", label: "You may like" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];