"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, ShoppingBag, Zap } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { pageRoutes } from "@/constants";
import type { Product } from "@/lib/types";
import { useCart } from "@/components/providers/cart-provider";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { QuantityStepper } from "@/components/commerce/quantity-stepper";
import { Button } from "@/components/ui/button";

/** Interactive purchase controls: quantity, add-to-bag, buy-now, save. */
export function ProductPurchase({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem, openMiniCart } = useCart();
  const { isSaved, toggle } = useWishlist();
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [buying, setBuying] = useState(false);

  const saved = isSaved(product.id);
  const soldOut = product.quantity <= 0;
  const lowStock = !soldOut && product.quantity <= 5;
  const maxQty = Math.max(1, product.quantity);
  const busy = adding || buying;

  async function addToCart() {
    if (soldOut || busy) return;
    setAdding(true);
    try {
      await addItem(product, qty);
      toast.success(`Added ${qty} to your bag`);
      openMiniCart();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't add to your bag."
      );
    } finally {
      setAdding(false);
    }
  }

  async function buyNow() {
    if (soldOut || busy) return;
    setBuying(true);
    try {
      await addItem(product, qty);
      router.push(pageRoutes.CHECKOUT);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't start checkout."
      );
      setBuying(false);
    }
  }

  return (
    <div className="mt-6">
      {soldOut ? (
        <p className="text-sm font-medium text-destructive">Currently sold out</p>
      ) : lowStock ? (
        <p className="text-sm font-medium text-accent">
          Only {product.quantity} left
        </p>
      ) : (
        <p className="text-sm text-success">In stock</p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <QuantityStepper
          value={qty}
          onChange={setQty}
          min={1}
          max={maxQty}
          disabled={soldOut}
        />
        <Button
          onClick={addToCart}
          size="lg"
          disabled={soldOut || busy}
          className="h-14 min-w-40 flex-1 rounded-full text-base"
        >
          <ShoppingBag className="size-4" />
          {adding ? "Adding…" : soldOut ? "Sold out" : "Add to bag"}
        </Button>
        <Button
          type="button"
          onClick={() => toggle(product)}
          variant="outline"
          size="icon-lg"
          aria-pressed={saved}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          className="size-14 shrink-0 rounded-full"
        >
          <Heart
            className={cn(
              "size-5 transition",
              saved ? "fill-primary text-primary" : "text-foreground"
            )}
          />
        </Button>
      </div>

      {!soldOut && (
        <Button
          type="button"
          onClick={buyNow}
          size="lg"
          disabled={busy}
          className="mt-3 h-14 w-full rounded-full bg-accent text-base text-accent-foreground transition-transform duration-300 hover:-translate-y-0.5 hover:bg-accent/90"
        >
          <Zap className="size-4" />
          {buying ? "Starting checkout…" : "Buy now"}
        </Button>
      )}
    </div>
  );
}
