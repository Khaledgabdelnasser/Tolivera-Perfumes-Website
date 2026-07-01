"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { useAuth } from "@/components/providers/auth-provider";
import { clientFetch } from "@/lib/actions/clientFetch";
import {
  addGuestItem,
  clearGuestCart,
  getGuestCart,
  removeGuestItem,
  setGuestItemQuantity,
  type GuestCartItem,
} from "@/lib/cart/guest-cart";
import type { Cart, Product } from "@/lib/types";

/** Unified, render-ready cart shape covering both guest and server carts. */
export interface CartLine {
  product_id: string;
  quantity: number;
  name: string;
  slug: string;
  image?: string;
  /** charged per unit (minor units) */
  unit_price: number;
  /** struck "was" price when on sale (minor units) */
  original_price?: number;
  on_sale: boolean;
  line_total: number;
  /** available stock, when known */
  stock?: number;
}

export interface CartView {
  lines: CartLine[];
  items_total: number;
  discount_total: number;
  /** null when unknown (guest carts — shipping is computed server-side) */
  shipping_fee: number | null;
  total_amount: number;
}

interface CartContextValue {
  cart: CartView | null;
  count: number;
  status: "loading" | "ready";
  isGuest: boolean;
  addItem: (product: Product, quantity: number) => Promise<void>;
  /** Add from a product snapshot (e.g. a wishlist line) without a full Product. */
  addBySnapshot: (
    item: {
      product_id: string;
      name: string;
      slug: string;
      image?: string;
      price: number;
      effective_price: number;
      on_sale: boolean;
      stock?: number;
    },
    quantity: number
  ) => Promise<void>;
  updateItem: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clear: () => Promise<void>;
  refresh: () => Promise<void>;
  miniCartOpen: boolean;
  openMiniCart: () => void;
  closeMiniCart: () => void;
}

const EMPTY: CartView = {
  lines: [],
  items_total: 0,
  discount_total: 0,
  shipping_fee: null,
  total_amount: 0,
};

const CartContext = createContext<CartContextValue | null>(null);

function viewFromServer(cart: Cart): CartView {
  return {
    lines: cart.items.map((item) => ({
      product_id: item.product_id,
      quantity: item.quantity,
      name: item.product?.name ?? "",
      slug: item.product?.slug ?? "",
      image: item.product?.images?.[0],
      unit_price: item.unit_price,
      original_price: item.original_price ?? undefined,
      on_sale: Boolean(item.original_price),
      line_total: item.line_total,
      stock: item.product?.quantity,
    })),
    items_total: cart.items_total,
    discount_total: cart.discount_total,
    shipping_fee: cart.shipping_fee,
    total_amount: cart.total_amount,
  };
}

function viewFromGuest(items: GuestCartItem[]): CartView {
  const lines: CartLine[] = items.map((item) => {
    const unit = item.snapshot.effective_price;
    return {
      product_id: item.product_id,
      quantity: item.quantity,
      name: item.snapshot.name,
      slug: item.snapshot.slug,
      image: item.snapshot.image,
      unit_price: unit,
      original_price: item.snapshot.on_sale ? item.snapshot.price : undefined,
      on_sale: item.snapshot.on_sale,
      line_total: unit * item.quantity,
      stock: item.snapshot.stock,
    };
  });
  const items_total = lines.reduce((sum, l) => sum + l.line_total, 0);
  return {
    lines,
    items_total,
    discount_total: 0,
    shipping_fee: null,
    total_amount: items_total,
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, status: authStatus } = useAuth();
  const [cart, setCart] = useState<CartView | null>(null);
  const [status, setStatus] = useState<"loading" | "ready">("loading");
  const [miniCartOpen, setMiniCartOpen] = useState(false);
  const mergedRef = useRef(false);

  const loadGuest = useCallback(() => {
    setCart(viewFromGuest(getGuestCart()));
    setStatus("ready");
  }, []);

  const loadServer = useCallback(async () => {
    const res = await clientFetch<Cart>({
      endpoint: "/cart",
      method: "GET",
      includeAuth: true,
      skipCache: true,
    });
    setCart(res.data ? viewFromServer(res.data) : EMPTY);
    setStatus("ready");
  }, []);

  const mergeGuestIntoServer = useCallback(async () => {
    const guest = getGuestCart();
    for (const item of guest) {
      await clientFetch({
        endpoint: "/cart/items",
        method: "POST",
        includeAuth: true,
        data: { product_id: item.product_id, quantity: item.quantity },
      });
    }
    clearGuestCart();
  }, []);

  // Resolve the cart once auth state is known; merge a guest cart on sign-in.
  useEffect(() => {
    if (authStatus === "loading") return;
    let active = true;
    (async () => {
      if (isAuthenticated) {
        if (!mergedRef.current) {
          mergedRef.current = true;
          if (getGuestCart().length > 0) await mergeGuestIntoServer();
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

  // Keep the guest view in sync with localStorage mutations.
  useEffect(() => {
    if (isAuthenticated) return;
    const handler = () => loadGuest();
    window.addEventListener("cart:changed", handler);
    return () => window.removeEventListener("cart:changed", handler);
  }, [isAuthenticated, loadGuest]);

  const addItem = useCallback(
    async (product: Product, quantity: number) => {
      if (isAuthenticated) {
        const res = await clientFetch<Cart>({
          endpoint: "/cart/items",
          method: "POST",
          includeAuth: true,
          data: { product_id: product.id, quantity },
        });
        if (res.error) {
          throw new Error(res.error.error?.message ?? "Couldn't add to your bag.");
        }
        if (res.data) setCart(viewFromServer(res.data));
      } else {
        addGuestItem({
          product_id: product.id,
          quantity,
          snapshot: {
            name: product.name,
            slug: product.slug,
            image: product.images?.[0],
            price: product.price,
            effective_price: product.effective_price,
            on_sale: product.on_sale,
            stock: product.quantity,
          },
        });
        // cart:changed event refreshes the guest view.
      }
    },
    [isAuthenticated]
  );

  const addBySnapshot = useCallback<CartContextValue["addBySnapshot"]>(
    async (item, quantity) => {
      if (isAuthenticated) {
        const res = await clientFetch<Cart>({
          endpoint: "/cart/items",
          method: "POST",
          includeAuth: true,
          data: { product_id: item.product_id, quantity },
        });
        if (res.error) {
          throw new Error(res.error.error?.message ?? "Couldn't add to your bag.");
        }
        if (res.data) setCart(viewFromServer(res.data));
      } else {
        addGuestItem({
          product_id: item.product_id,
          quantity,
          snapshot: {
            name: item.name,
            slug: item.slug,
            image: item.image,
            price: item.price,
            effective_price: item.effective_price,
            on_sale: item.on_sale,
            stock: item.stock ?? 99,
          },
        });
      }
    },
    [isAuthenticated]
  );

  const updateItem = useCallback(
    async (productId: string, quantity: number) => {
      if (isAuthenticated) {
        const res = await clientFetch<Cart>({
          endpoint: `/cart/items/${productId}`,
          method: "PATCH",
          includeAuth: true,
          data: { quantity },
        });
        if (res.error) {
          throw new Error(res.error.error?.message ?? "Couldn't update your bag.");
        }
        if (res.data) setCart(viewFromServer(res.data));
      } else {
        setGuestItemQuantity(productId, quantity);
      }
    },
    [isAuthenticated]
  );

  const removeItem = useCallback(
    async (productId: string) => {
      if (isAuthenticated) {
        const res = await clientFetch<Cart>({
          endpoint: `/cart/items/${productId}`,
          method: "DELETE",
          includeAuth: true,
        });
        if (res.data) setCart(viewFromServer(res.data));
      } else {
        removeGuestItem(productId);
      }
    },
    [isAuthenticated]
  );

  const clear = useCallback(async () => {
    if (isAuthenticated) {
      const res = await clientFetch<Cart>({
        endpoint: "/cart",
        method: "DELETE",
        includeAuth: true,
      });
      if (res.data) setCart(viewFromServer(res.data));
    } else {
      clearGuestCart();
    }
  }, [isAuthenticated]);

  const refresh = useCallback(async () => {
    if (isAuthenticated) await loadServer();
    else loadGuest();
  }, [isAuthenticated, loadServer, loadGuest]);

  const count = cart?.lines.reduce((sum, l) => sum + l.quantity, 0) ?? 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        count,
        status,
        isGuest: !isAuthenticated,
        addItem,
        addBySnapshot,
        updateItem,
        removeItem,
        clear,
        refresh,
        miniCartOpen,
        openMiniCart: () => setMiniCartOpen(true),
        closeMiniCart: () => setMiniCartOpen(false),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a <CartProvider>");
  return ctx;
}
