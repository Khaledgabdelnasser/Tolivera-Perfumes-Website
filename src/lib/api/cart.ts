// Client-side cart operations (authenticated). Every endpoint returns the FULL
// updated cart with server-computed totals — callers just store `res.data`.
import { clientFetch } from "@/lib/actions/clientFetch";
import type { Cart } from "@/lib/types";

const CART = "/cart";

/** GET the cart (creates an empty one on first access). */
export function getCart() {
  return clientFetch<Cart>({ endpoint: CART, includeAuth: true, skipCache: true });
}

/** Add a product (or increment if already present). Pass `variantId` for a size variant. */
export function addToCart(productId: string, quantity = 1, variantId?: string) {
  return clientFetch<Cart>({
    endpoint: `${CART}/items`,
    method: "POST",
    data: variantId
      ? { product_id: productId, quantity, variant_id: variantId }
      : { product_id: productId, quantity },
    includeAuth: true,
    skipCache: true,
  });
}

/** Set the absolute quantity of a line (`0` removes it). `itemId` is the CartItem id. */
export function setCartItemQuantity(itemId: string, quantity: number) {
  return clientFetch<Cart>({
    endpoint: `${CART}/items/${itemId}`,
    method: "PATCH",
    data: { quantity },
    includeAuth: true,
    skipCache: true,
  });
}

/** Remove one line entirely. `itemId` is the CartItem id (not the product id). */
export function removeCartItem(itemId: string) {
  return clientFetch<Cart>({
    endpoint: `${CART}/items/${itemId}`,
    method: "DELETE",
    includeAuth: true,
    skipCache: true,
  });
}

/** Clear all items. */
export function clearCart() {
  return clientFetch<Cart>({
    endpoint: CART,
    method: "DELETE",
    includeAuth: true,
    skipCache: true,
  });
}
