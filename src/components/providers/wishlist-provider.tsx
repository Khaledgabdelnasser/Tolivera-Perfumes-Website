"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { toast } from "sonner";
import {
  addToWishlist,
  getWishlistIds,
  removeFromWishlist,
} from "@/lib/api/wishlist";
import {
  clearGuestWishlist,
  readGuestWishlist,
  writeGuestWishlist,
} from "@/lib/guest-cart";
import { useAuth } from "./auth-provider";

interface WishlistContextValue {
  ids: Set<string>;
  count: number;
  isWishlisted: (productId: string) => boolean;
  toggle: (productId: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [ids, setIds] = useState<Set<string>>(new Set());

  // Hydrate from local storage when signed out; on login replay guest favourites
  // into the account then load the server set. State writes are deferred to a
  // microtask so they don't run in the effect body (react-hooks/set-state-in-effect).
  useEffect(() => {
    if (authLoading) return;
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      if (!isAuthenticated) {
        setIds(new Set(readGuestWishlist()));
        return;
      }
      void (async () => {
        const guest = readGuestWishlist();
        if (guest.length) {
          // Placeholder products aren't in the backend — ignore their failures.
          for (const id of guest) {
            await addToWishlist(id).catch(() => undefined);
          }
          clearGuestWishlist();
        }
        const res = await getWishlistIds();
        if (active && res.data) setIds(new Set(res.data));
      })();
    });
    return () => {
      active = false;
    };
  }, [authLoading, isAuthenticated]);

  const isWishlisted = useCallback((productId: string) => ids.has(productId), [ids]);

  const toggle = useCallback(
    async (productId: string) => {
      const wasSaved = ids.has(productId);
      // Optimistic update — reverted below if a server request fails.
      setIds((prev) => {
        const next = new Set(prev);
        if (wasSaved) next.delete(productId);
        else next.add(productId);
        return next;
      });

      if (!isAuthenticated) {
        const current = new Set(readGuestWishlist());
        if (wasSaved) current.delete(productId);
        else current.add(productId);
        writeGuestWishlist([...current]);
        toast.success(wasSaved ? "Removed from wishlist." : "Saved to wishlist.");
        return;
      }

      const res = wasSaved
        ? await removeFromWishlist(productId)
        : await addToWishlist(productId);
      if (res.error) {
        setIds((prev) => {
          const next = new Set(prev);
          if (wasSaved) next.add(productId);
          else next.delete(productId);
          return next;
        });
        toast.error(res.error.error?.message ?? "Could not update your wishlist.");
      } else {
        toast.success(wasSaved ? "Removed from wishlist." : "Saved to wishlist.");
      }
    },
    [ids, isAuthenticated],
  );

  return (
    <WishlistContext.Provider
      value={{ ids, count: ids.size, isWishlisted, toggle }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within <WishlistProvider>");
  return ctx;
}
