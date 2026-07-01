"use client";

import { Heart } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";
import { useWishlist } from "@/components/providers/wishlist-provider";

/** Heart toggle for product cards. Stops propagation so it works over a card's stretched link. */
export function WishlistHeart({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(product.id);

  return (
    <button
      type="button"
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      aria-pressed={saved}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void toggle(product);
      }}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-full bg-background/80 backdrop-blur transition hover:bg-background",
        className
      )}
    >
      <Heart className={cn("size-4", saved ? "fill-primary text-primary" : "text-foreground")} />
    </button>
  );
}
