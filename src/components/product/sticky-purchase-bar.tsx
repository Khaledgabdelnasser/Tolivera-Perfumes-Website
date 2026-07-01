"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";
import { useCart } from "@/components/providers/cart-provider";
import { Price } from "@/components/commerce/price";

/**
 * Floating purchase bar revealed once the main purchase block scrolls out of
 * view (observes the `#purchase-anchor` element rendered next to the CTAs).
 * Sits above the mobile tab bar; native slide-in transform.
 */
export function StickyPurchaseBar({ product }: { product: Product }) {
  const { addItem, openMiniCart } = useCart();
  const [show, setShow] = useState(false);
  const [adding, setAdding] = useState(false);
  const soldOut = product.quantity <= 0;

  useEffect(() => {
    const anchor = document.getElementById("purchase-anchor");
    if (!anchor) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setShow(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    io.observe(anchor);
    return () => io.disconnect();
  }, []);

  async function add() {
    if (soldOut || adding) return;
    setAdding(true);
    try {
      await addItem(product, 1);
      openMiniCart();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't add to your bag."
      );
    } finally {
      setAdding(false);
    }
  }

  return (
    <div
      aria-hidden={!show}
      className={cn(
        "fixed inset-x-0 bottom-16 z-40 border-t border-border bg-background/95 backdrop-blur transition-transform duration-300 ease-out lg:bottom-0",
        show ? "translate-y-0" : "pointer-events-none translate-y-[160%]"
      )}
    >
      <div className="container flex items-center gap-3 py-2.5">
        <span className="relative hidden size-11 shrink-0 overflow-hidden rounded-lg bg-secondary ring-1 ring-border/60 sm:block">
          {product.images?.[0] && (
            <Image
              src={product.images[0]}
              alt=""
              fill
              sizes="44px"
              className="object-cover"
            />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">
            {product.name}
          </p>
          <Price
            className="text-sm"
            price={product.price}
            effectivePrice={product.effective_price}
            onSale={product.on_sale}
          />
        </div>
        <button
          type="button"
          onClick={add}
          disabled={soldOut || adding}
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-transform duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ShoppingBag className="size-4" />
          {soldOut ? "Sold out" : adding ? "Adding…" : "Add to bag"}
        </button>
      </div>
    </div>
  );
}
