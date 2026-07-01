"use client";

/**
 * Client-side guest cart (localStorage). The API has no guest-cart endpoint, so
 * unauthenticated shoppers build a cart here; on login it's merged into the
 * server cart (commerce phase). Each item keeps a small product snapshot so the
 * cart/mini-cart can render without re-fetching.
 *
 * A `cart:changed` event fires on every mutation so UI (badge, mini-cart) can
 * react without a global store.
 */

export interface GuestCartSnapshot {
  name: string;
  slug: string;
  image?: string;
  /** minor units */
  price: number;
  /** minor units (sale price when on sale) */
  effective_price: number;
  on_sale: boolean;
  /** available stock at the time of adding */
  stock: number;
}

export interface GuestCartItem {
  product_id: string;
  quantity: number;
  snapshot: GuestCartSnapshot;
}

const KEY = "tolivera_guest_cart";
const MAX_QTY = 999;

function read(): GuestCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as GuestCartItem[]) : [];
  } catch {
    return [];
  }
}

function write(items: GuestCartItem[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("cart:changed"));
}

export function getGuestCart(): GuestCartItem[] {
  return read();
}

export function getGuestCartCount(): number {
  return read().reduce((sum, item) => sum + item.quantity, 0);
}

export function addGuestItem(item: GuestCartItem): void {
  const items = read();
  const existing = items.find((i) => i.product_id === item.product_id);
  if (existing) {
    existing.quantity = Math.min(MAX_QTY, existing.quantity + item.quantity);
    existing.snapshot = item.snapshot;
  } else {
    items.push({ ...item, quantity: Math.min(MAX_QTY, item.quantity) });
  }
  write(items);
}

export function setGuestItemQuantity(productId: string, quantity: number): void {
  let items = read();
  if (quantity <= 0) {
    items = items.filter((i) => i.product_id !== productId);
  } else {
    const existing = items.find((i) => i.product_id === productId);
    if (existing) existing.quantity = Math.min(MAX_QTY, quantity);
  }
  write(items);
}

export function removeGuestItem(productId: string): void {
  write(read().filter((i) => i.product_id !== productId));
}

export function clearGuestCart(): void {
  write([]);
}
