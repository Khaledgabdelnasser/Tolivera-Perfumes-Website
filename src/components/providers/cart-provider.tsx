"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import {
  addToCart,
  clearCart,
  getCart,
  removeCartItem,
  setCartItemQuantity,
} from "@/lib/api/cart";
import type { Cart, CartItem, Product } from "@/lib/types";
import { apiErrorMessage } from "@/lib/helpers";
import {
  buildGuestCart,
  clearGuestLines,
  readGuestLines,
  writeGuestLines,
  type GuestLine,
} from "@/lib/guest-cart";
import { useAuth } from "./auth-provider";

/** Extra add-to-cart context — the selected variant plus the product snapshot guests need. */
export interface AddItemOptions {
  /** Full product snapshot — required for guest (signed-out) adds so the line renders. */
  product?: Product;
  /** Selected size-variant id — sent to the backend and remembered for guest→login merge. */
  variantId?: string;
  /** Selected size label (display only). */
  size?: string;
  /** Selected variant's unit price (minor units) for the guest line. */
  unitPrice?: number;
}

interface CartContextValue {
  cart: Cart | null;
  itemCount: number;
  /** True while the cart is (re)loading from the server. */
  isLoading: boolean;
  /** product_id currently mutating — for per-line spinners. `null` when idle. */
  pendingId: string | null;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  setOpen: (open: boolean) => void;
  addItem: (productId: string, quantity?: number, opts?: AddItemOptions) => Promise<void>;
  /** Set a line's quantity. Takes the CartItem so the server call can use the line id. */
  updateItem: (item: CartItem, quantity: number) => Promise<void>;
  /** Remove a line. Takes the CartItem so the server call can use the line id. */
  removeItem: (item: CartItem) => Promise<void>;
  clear: () => Promise<void>;
  refresh: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [serverCart, setServerCart] = useState<Cart | null>(null);
  const [guestLines, setGuestLines] = useState<GuestLine[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  // The active cart: the server cart when signed in, otherwise a synthesized
  // local cart built from the guest lines (identical shape for the UI).
  const cart = useMemo(
    () => (isAuthenticated ? serverCart : buildGuestCart(guestLines)),
    [isAuthenticated, serverCart, guestLines],
  );

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setServerCart(null);
      return;
    }
    setIsLoading(true);
    const res = await getCart();
    if (res.data) setServerCart(res.data);
    setIsLoading(false);
  }, [isAuthenticated]);

  const persistGuest = useCallback((lines: GuestLine[]) => {
    setGuestLines(lines);
    writeGuestLines(lines);
  }, []);

  // On auth settle: hydrate the guest cart when signed out, or (once) replay it
  // into the account on login. State writes are deferred to a microtask so they
  // don't run synchronously in the effect body (react-hooks/set-state-in-effect).
  const mergedRef = useRef(false);
  useEffect(() => {
    if (authLoading) return;
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      if (!isAuthenticated) {
        mergedRef.current = false;
        setServerCart(null);
        setGuestLines(readGuestLines());
        return;
      }
      const lines = readGuestLines();
      if (lines.length && !mergedRef.current) {
        mergedRef.current = true;
        void (async () => {
          // Placeholder products aren't in the backend — ignore their failures.
          for (const line of lines) {
            await addToCart(line.product.id, line.quantity, line.variantId).catch(
              () => undefined,
            );
          }
          clearGuestLines();
          if (active) setGuestLines([]);
          void refresh();
        })();
      } else {
        void refresh();
      }
    });
    return () => {
      active = false;
    };
  }, [authLoading, isAuthenticated, refresh]);

  /** Shared success/error handling for server mutations (all return the full cart). */
  const applyMutation = useCallback(
    (data: Cart | null, error: unknown, fallback: string) => {
      if (data) {
        setServerCart(data);
        return true;
      }
      toast.error(apiErrorMessage(error, fallback));
      return false;
    },
    [],
  );

  const addItem = useCallback(
    async (productId: string, quantity = 1, opts: AddItemOptions = {}) => {
      const { product, variantId, size, unitPrice } = opts;
      if (!isAuthenticated) {
        // Guest cart — snapshot the product (+ chosen variant) locally.
        if (!product) return;
        const lines = readGuestLines();
        const exists = lines.some((l) => l.product.id === productId);
        const next = exists
          ? lines.map((l) =>
              l.product.id === productId
                ? {
                    ...l,
                    quantity: l.quantity + quantity,
                    variantId: variantId ?? l.variantId,
                    size: size ?? l.size,
                    price: unitPrice ?? l.price,
                  }
                : l,
            )
          : [...lines, { product, quantity, variantId, size, price: unitPrice }];
        persistGuest(next);
        setIsOpen(true);
        toast.success("Added to your cart.");
        return;
      }
      setPendingId(productId);
      const res = await addToCart(productId, quantity, variantId);
      const ok = applyMutation(res.data, res.error, "Could not add to cart.");
      setPendingId(null);
      if (ok) {
        setIsOpen(true);
        toast.success("Added to your cart.");
      }
    },
    [applyMutation, isAuthenticated, persistGuest],
  );

  const updateItem = useCallback(
    async (item: CartItem, quantity: number) => {
      if (!isAuthenticated) {
        persistGuest(
          readGuestLines()
            .map((l) => (l.product.id === item.product_id ? { ...l, quantity } : l))
            .filter((l) => l.quantity > 0),
        );
        return;
      }
      setPendingId(item.product_id);
      // The backend keys cart lines by CartItem.id, not product id.
      const res = await setCartItemQuantity(item.id, quantity);
      applyMutation(res.data, res.error, "Could not update the cart.");
      setPendingId(null);
    },
    [applyMutation, isAuthenticated, persistGuest],
  );

  const removeItem = useCallback(
    async (item: CartItem) => {
      if (!isAuthenticated) {
        persistGuest(readGuestLines().filter((l) => l.product.id !== item.product_id));
        return;
      }
      setPendingId(item.product_id);
      const res = await removeCartItem(item.id);
      applyMutation(res.data, res.error, "Could not remove the item.");
      setPendingId(null);
    },
    [applyMutation, isAuthenticated, persistGuest],
  );

  const clear = useCallback(async () => {
    if (!isAuthenticated) {
      persistGuest([]);
      return;
    }
    const res = await clearCart();
    applyMutation(res.data, res.error, "Could not clear the cart.");
  }, [applyMutation, isAuthenticated, persistGuest]);

  const itemCount = useMemo(
    () => cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0,
    [cart],
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        itemCount,
        isLoading,
        pendingId,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        setOpen: setIsOpen,
        addItem,
        updateItem,
        removeItem,
        clear,
        refresh,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within <CartProvider>");
  return ctx;
}
