// Client-side wishlist operations (authenticated).
import { clientFetch } from "@/lib/actions/clientFetch";
import type { Paginated, WishlistItem } from "@/lib/types";

const WISHLIST = "/wishlist";

/** Paginated wishlist items, newest first, each with the nested product. */
export function getWishlist(page = 1) {
  return clientFetch<Paginated<WishlistItem>>({
    endpoint: `${WISHLIST}?page=${page}`,
    includeAuth: true,
    skipCache: true,
  });
}

/** Plain array of saved product ids — for marking hearts on product cards. */
export function getWishlistIds() {
  return clientFetch<string[]>({
    endpoint: `${WISHLIST}/ids`,
    includeAuth: true,
    skipCache: true,
  });
}

/** Save a product (idempotent). */
export function addToWishlist(productId: string) {
  return clientFetch<Paginated<WishlistItem>>({
    endpoint: `${WISHLIST}/items`,
    method: "POST",
    data: { product_id: productId },
    includeAuth: true,
    skipCache: true,
  });
}

/** Remove a saved product (no-op if not saved). */
export function removeFromWishlist(productId: string) {
  return clientFetch<Paginated<WishlistItem>>({
    endpoint: `${WISHLIST}/items/${productId}`,
    method: "DELETE",
    includeAuth: true,
    skipCache: true,
  });
}
