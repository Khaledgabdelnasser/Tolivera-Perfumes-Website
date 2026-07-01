"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { clientFetch } from "@/lib/actions/clientFetch";
import { useCart } from "@/components/providers/cart-provider";
import { pageRoutes } from "@/constants";

/**
 * "Buy again" — re-add an order's items to the cart (best-effort; items that are
 * no longer available are skipped) then send the shopper to the cart.
 */
export function useReorder() {
  const router = useRouter();
  const { refresh } = useCart();

  return async (items: { product_id: string; quantity: number }[]) => {
    let added = 0;
    for (const item of items) {
      const res = await clientFetch({
        endpoint: "/cart/items",
        method: "POST",
        includeAuth: true,
        data: { product_id: item.product_id, quantity: item.quantity },
      });
      if (!res.error) added += 1;
    }
    await refresh();
    if (added === 0) {
      toast.error("Those items are no longer available.");
      return;
    }
    toast.success(
      added === items.length
        ? "Added to your bag"
        : "Some items were added to your bag"
    );
    router.push(pageRoutes.CART);
  };
}
