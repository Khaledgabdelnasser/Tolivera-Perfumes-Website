"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";

import { clientFetch } from "@/lib/actions/clientFetch";
import { pickList } from "@/lib/api/list";
import { useAuth } from "@/components/providers/auth-provider";
import {
  addGuestWishlist,
  clearGuestWishlist,
  getGuestWishlist,
  removeGuestWishlist,
  type GuestWishlistItem,
} from "@/lib/wishlist/guest-wishlist";
import type { Product } from "@/lib/types";

export interface WishlistLine {
  product_id: string;
  name: string;
  slug: string;
  image?: string;
  price: number;
  effective_price: number;
  on_sale: boolean;
  /** Optional real metadata for richer wishlist cards (absent on older guest entries). */
  category?: string;
  description?: string;
}

interface WishlistContextValue {
  items: WishlistLine[];
  count: number;
  status: "loading" | "ready";
  isSaved: (productId: string) => boolean;
  toggle: (product: Product) => Promise<void>;
  remove: (productId: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

function lineFromProduct(p: Product): WishlistLine {
  return {
    product_id: p.id,
    name: p.name,
    slug: p.slug,
    image: p.images?.[0],
    price: p.price,
    effective_price: p.effective_price,
    on_sale: p.on_sale,
    category: p.category?.name,
    description: p.description ?? undefined,
  };
}

function lineFromGuest(item: GuestWishlistItem): WishlistLine {
  return { product_id: item.product_id, ...item.snapshot };
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, status: authStatus } = useAuth();
  const [ids, setIds] = useState<Set<string>>(new Set());
  const [items, setItems] = useState<WishlistLine[]>([]);
  const [status, setStatus] = useState<"loading" | "ready">("loading");
  const mergedRef = useRef(false);

  const loadGuest = useCallback(() => {
    const guest = getGuestWishlist();
    setItems(guest.map(lineFromGuest));
    setIds(new Set(guest.map((g) => g.product_id)));
    setStatus("ready");
  }, []);

  const loadServer = useCallback(async () => {
    const [idsRes, listRes] = await Promise.all([
      clientFetch<string[]>({
        endpoint: "/wishlist/ids",
        method: "GET",
        includeAuth: true,
        skipCache: true,
      }),
      clientFetch<unknown>({
        endpoint: "/wishlist",
        method: "GET",
        includeAuth: true,
        skipCache: true,
      }),
    ]);
    setIds(new Set(idsRes.data ?? []));
    const wlItems = pickList<{ product?: Product }>(listRes.data);
    setItems(
      wlItems
        .map((w) => w.product)
        .filter((p): p is Product => Boolean(p))
        .map(lineFromProduct)
    );
    setStatus("ready");
  }, []);

  const mergeGuestIntoServer = useCallback(async () => {
    for (const item of getGuestWishlist()) {
      await clientFetch({
        endpoint: "/wishlist/items",
        method: "POST",
        includeAuth: true,
        data: { product_id: item.product_id },
      });
    }
    clearGuestWishlist();
  }, []);

  useEffect(() => {
    if (authStatus === "loading") return;
    let active = true;
    (async () => {
      if (isAuthenticated) {
        if (!mergedRef.current) {
          mergedRef.current = true;
          if (getGuestWishlist().length > 0) await mergeGuestIntoServer();
        }
        if (active) await loadServer();
      } else {
        mergedRef.current = false;
        if (active) loadGuest();
      }
    })();
    return () => {
      active = false;
    };
  }, [isAuthenticated, authStatus, loadServer, loadGuest, mergeGuestIntoServer]);

  // Sync guest view across components.
  useEffect(() => {
    if (isAuthenticated) return;
    const handler = () => loadGuest();
    window.addEventListener("wishlist:changed", handler);
    return () => window.removeEventListener("wishlist:changed", handler);
  }, [isAuthenticated, loadGuest]);

  const add = useCallback(
    async (product: Product) => {
      setIds((prev) => new Set(prev).add(product.id));
      setItems((prev) =>
        prev.some((i) => i.product_id === product.id)
          ? prev
          : [lineFromProduct(product), ...prev]
      );
      if (isAuthenticated) {
        const res = await clientFetch({
          endpoint: "/wishlist/items",
          method: "POST",
          includeAuth: true,
          data: { product_id: product.id },
        });
        if (res.error) {
          setIds((prev) => {
            const next = new Set(prev);
            next.delete(product.id);
            return next;
          });
          setItems((prev) => prev.filter((i) => i.product_id !== product.id));
          toast.error("Couldn't save to your wishlist.");
          return;
        }
      } else {
        addGuestWishlist({
          product_id: product.id,
          snapshot: {
            name: product.name,
            slug: product.slug,
            image: product.images?.[0],
            price: product.price,
            effective_price: product.effective_price,
            on_sale: product.on_sale,
            category: product.category?.name,
            description: product.description ?? undefined,
          },
        });
      }
    },
    [isAuthenticated]
  );

  const remove = useCallback(
    async (productId: string) => {
      setIds((prev) => {
        const next = new Set(prev);
        next.delete(productId);
        return next;
      });
      setItems((prev) => prev.filter((i) => i.product_id !== productId));
      if (isAuthenticated) {
        await clientFetch({
          endpoint: `/wishlist/items/${productId}`,
          method: "DELETE",
          includeAuth: true,
        });
      } else {
        removeGuestWishlist(productId);
      }
    },
    [isAuthenticated]
  );

  const toggle = useCallback(
    async (product: Product) => {
      if (ids.has(product.id)) await remove(product.id);
      else await add(product);
    },
    [ids, add, remove]
  );

  const isSaved = useCallback((id: string) => ids.has(id), [ids]);

  return (
    <WishlistContext.Provider
      value={{ items, count: ids.size, status, isSaved, toggle, remove }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within a <WishlistProvider>");
  return ctx;
}
