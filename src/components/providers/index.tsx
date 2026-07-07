"use client";

import { AuthProvider } from "./auth-provider";
import { WishlistProvider } from "./wishlist-provider";
import { CartProvider } from "./cart-provider";

/**
 * Single client boundary that composes every app-wide provider.
 * Order matters: Auth must wrap Wishlist + Cart (both read the session).
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <WishlistProvider>
        <CartProvider>{children}</CartProvider>
      </WishlistProvider>
    </AuthProvider>
  );
}

export { useAuth } from "./auth-provider";
export { useCart } from "./cart-provider";
export { useWishlist } from "./wishlist-provider";
