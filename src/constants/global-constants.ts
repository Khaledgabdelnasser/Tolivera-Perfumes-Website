export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://tolivera-perfumes.vercel.app";

// main routes for the application
export enum pageRoutes {
  HOME = "/",
  SHOP = "/shop",
  PRODUCT = "/product",
  CART = "/cart",
  CHECKOUT = "/checkout",
  WISHLIST = "/wishlist",
  ACCOUNT = "/account",
  ORDERS = "/account/orders",
  ADDRESSES = "/account/addresses",
  SETTINGS = "/account/settings",
  PROFILE = "/account/profile",
  LOGIN = "/login",
  SIGNUP = "/register",
  CONTACT_US = "/contact-us",
  ABOUT_US = "/about-us",
}

/** Build a product detail path from a slug (or id). */
export const productPath = (slugOrId: string) =>
  `${pageRoutes.PRODUCT}/${slugOrId}`;

/** Build a shop path filtered/sorted via query params. */
export const shopPath = (params?: Record<string, string | number | undefined>) => {
  if (!params) return pageRoutes.SHOP as string;
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") qs.set(key, String(value));
  }
  const query = qs.toString();
  return query ? `${pageRoutes.SHOP}?${query}` : (pageRoutes.SHOP as string);
};