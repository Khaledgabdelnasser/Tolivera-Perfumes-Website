import type { Cart, CartItem, Product } from "@/lib/types";

/**
 * Guest (signed-out) cart + wishlist persistence.
 *
 * Signed-out shoppers get a local cart/wishlist stored in localStorage so they
 * can add products — including demo/showroom placeholders that have no backend
 * record — without logging in. On login the providers replay these into the
 * account (best-effort; placeholders that the backend rejects are dropped) and
 * clear local storage, so the server cart stays authoritative once signed in.
 */

const CART_KEY = "tolivera_guest_cart";
const WISHLIST_KEY = "tolivera_guest_wishlist";

/** A stored guest cart line — a full product snapshot + quantity (+ chosen size/price). */
export interface GuestLine {
  product: Product;
  quantity: number;
  /** Selected size variant id — replayed to the backend on guest→login merge. */
  variantId?: string;
  /** Selected size label (display). */
  size?: string;
  /** Selected variant's unit price (minor units), when a size variant was chosen. */
  price?: number;
}

function read<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function write(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore quota / serialization errors */
  }
}

function remove(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

export const readGuestLines = () => read<GuestLine>(CART_KEY);
export const writeGuestLines = (lines: GuestLine[]) => write(CART_KEY, lines);
export const clearGuestLines = () => remove(CART_KEY);

export const readGuestWishlist = () => read<string>(WISHLIST_KEY);
export const writeGuestWishlist = (ids: string[]) => write(WISHLIST_KEY, ids);
export const clearGuestWishlist = () => remove(WISHLIST_KEY);

/** Build a display `Cart` (the shape the drawer/badge expect) from guest lines. */
export function buildGuestCart(lines: GuestLine[]): Cart {
  const items: CartItem[] = lines.map((line) => {
    const unit = line.price ?? line.product.effective_price;
    return {
      id: `guest-${line.product.id}`,
      cart_id: "guest",
      product_id: line.product.id,
      quantity: line.quantity,
      unit_price: unit,
      original_price: line.product.on_sale ? line.product.price : null,
      discount_percent: null,
      line_total: unit * line.quantity,
      product: line.product,
      size: line.size ?? null,
    };
  });
  const items_total = items.reduce((sum, item) => sum + item.line_total, 0);
  return {
    id: "guest",
    user_id: "guest",
    updated_at: "",
    items,
    items_total,
    discount_total: 0,
    shipping_fee: 0,
    total_amount: items_total,
  };
}
