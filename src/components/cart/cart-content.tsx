"use client";

import { useCart } from "@/components/providers/cart-provider";
import { Skeleton } from "@/components/ui/skeleton";
import { LuxuryCartItem } from "./luxury-cart-item";
import { LuxuryOrderSummary } from "./luxury-order-summary";
import { EmptyCartState } from "./empty-cart-state";

/**
 * Full cart page body: a list of luxury item cards beside a sticky order
 * summary. Reads the live cart from the provider (guest or server).
 */
export function CartContent() {
  const { cart, status, updateItem, removeItem } = useCart();

  if (status === "loading") return <CartSkeleton />;

  const lines = cart?.lines ?? [];
  if (lines.length === 0) {
    return (
      <EmptyCartState className="rounded-3xl border border-dashed border-border bg-card/50 py-20" />
    );
  }

  const count = lines.reduce((sum, l) => sum + l.quantity, 0);
  // Guests don't know shipping until checkout — show subtotal as the total.
  const total = cart!.shipping_fee == null ? cart!.items_total : cart!.total_amount;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-12">
      <ul className="space-y-4">
        {lines.map((line) => (
          <li key={line.product_id}>
            <div className="rounded-3xl bg-card p-5 shadow-sm ring-1 ring-border/60 transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:p-6">
              <LuxuryCartItem
                line={line}
                onUpdate={updateItem}
                onRemove={removeItem}
              />
            </div>
          </li>
        ))}
      </ul>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <LuxuryOrderSummary
          count={count}
          itemsTotal={cart!.items_total}
          discountTotal={cart!.discount_total}
          shippingFee={cart!.shipping_fee}
          total={total}
        />
      </aside>
    </div>
  );
}

function CartSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-12">
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="flex gap-5 rounded-3xl bg-card p-5 ring-1 ring-border/60 sm:p-6"
          >
            <Skeleton className="aspect-[4/5] w-24 rounded-xl sm:w-28" />
            <div className="flex-1 space-y-2 py-1">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-6 h-11 w-32 rounded-full" />
            </div>
          </div>
        ))}
      </div>
      <Skeleton className="h-96 rounded-3xl" />
    </div>
  );
}
