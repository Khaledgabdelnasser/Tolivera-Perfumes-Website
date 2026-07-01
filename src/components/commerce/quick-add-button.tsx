"use client";

import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";
import { useCart } from "@/components/providers/cart-provider";

/** Quick "add to bag" overlay for product cards (hidden until card hover on desktop). */
export function QuickAddButton({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const { addItem, openMiniCart } = useCart();
  const [loading, setLoading] = useState(false);

  if (product.quantity <= 0) return null;

  return (
    <button
      type="button"
      disabled={loading}
      onClick={async (e) => {
        e.preventDefault();
        e.stopPropagation();
        setLoading(true);
        try {
          await addItem(product, 1);
          openMiniCart();
        } catch (err) {
          toast.error(err instanceof Error ? err.message : "Couldn't add to your bag.");
        } finally {
          setLoading(false);
        }
      }}
      className={cn(
        "inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-medium text-background transition hover:opacity-90 disabled:opacity-60",
        className
      )}
    >
      <ShoppingBag className="size-3.5" />
      {loading ? "Adding…" : "Add to bag"}
    </button>
  );
}
