"use client";

import { Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { useWishlist } from "@/components/providers/wishlist-provider";

/**
 * Round trash button for wishlist product cards — an explicit "remove from
 * wishlist" affordance (clearer than the heart toggle when every item is
 * already saved). Stops propagation so it works over the card's stretched link.
 */
export function WishlistRemoveButton({
  productId,
  name,
  className,
}: {
  productId: string;
  name: string;
  className?: string;
}) {
  const { remove } = useWishlist();

  return (
    <button
      type="button"
      aria-label={`Remove ${name} from wishlist`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void remove(productId);
      }}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-full bg-background/80 text-muted-foreground shadow-sm backdrop-blur transition hover:bg-background hover:text-destructive",
        className
      )}
    >
      <Trash2 className="size-4" />
    </button>
  );
}
