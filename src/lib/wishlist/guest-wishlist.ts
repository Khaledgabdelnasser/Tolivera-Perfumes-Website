"use client";

/**
 * Client-side guest wishlist (localStorage). The API's wishlist is auth-only,
 * so unauthenticated shoppers save here; on login it's merged into the server
 * wishlist. A small product snapshot is kept so the wishlist page can render
 * without re-fetching. Fires `wishlist:changed` on every mutation.
 */

export interface GuestWishlistSnapshot {
  name: string;
  slug: string;
  image?: string;
  price: number;
  effective_price: number;
  on_sale: boolean;
  category?: string;
  description?: string;
}

export interface GuestWishlistItem {
  product_id: string;
  snapshot: GuestWishlistSnapshot;
}

const KEY = "tolivera_guest_wishlist";

function read(): GuestWishlistItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as GuestWishlistItem[]) : [];
  } catch {
    return [];
  }
}

function write(items: GuestWishlistItem[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("wishlist:changed"));
}

export function getGuestWishlist(): GuestWishlistItem[] {
  return read();
}

export function addGuestWishlist(item: GuestWishlistItem): void {
  const items = read();
  if (items.some((i) => i.product_id === item.product_id)) return; // idempotent
  write([item, ...items]);
}

export function removeGuestWishlist(productId: string): void {
  write(read().filter((i) => i.product_id !== productId));
}

export function clearGuestWishlist(): void {
  write([]);
}
