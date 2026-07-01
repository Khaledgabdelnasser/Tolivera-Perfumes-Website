"use client";

import { ShoppingBag } from "lucide-react";

import { cn } from "@/lib/utils";
import { useCart } from "@/components/providers/cart-provider";

/** Header cart icon: shows the live item count and opens the mini-cart. */
export function CartButton({ className }: { className?: string }) {
  const { count, openMiniCart } = useCart();

  return (
    <button
      type="button"
      aria-label={`Open bag, ${count} ${count === 1 ? "item" : "items"}`}
      onClick={openMiniCart}
      className={cn(
        "relative inline-flex size-10 items-center justify-center rounded-md text-foreground hover:bg-secondary",
        className
      )}
    >
      <ShoppingBag className="size-5" />
      {count > 0 && (
        <span className="absolute right-1 top-1 inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium leading-4 text-primary-foreground">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}
