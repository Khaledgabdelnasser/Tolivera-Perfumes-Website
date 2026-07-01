"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { pageRoutes } from "@/constants";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { useCart } from "@/components/providers/cart-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { Price } from "@/components/commerce/price";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function WishlistContent() {
  const { items, status, remove } = useWishlist();
  const { addBySnapshot, openMiniCart } = useCart();
  const { isAuthenticated } = useAuth();

  async function addToBag(item: (typeof items)[number]) {
    try {
      await addBySnapshot(item, 1);
      openMiniCart();
      toast.success("Added to your bag");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't add to your bag."
      );
    }
  }

  if (status === "loading") {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="aspect-[3/4] w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 px-6 py-20 text-center">
        <p className="font-display text-2xl">Nothing saved yet</p>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          Tap the heart on any fragrance to keep it here.
        </p>
        <Button asChild className="mt-6 rounded-full">
          <Link href={pageRoutes.SHOP}>Discover fragrances</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      {!isAuthenticated && (
        <p className="mb-6 rounded-lg border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
          <Link
            href={`${pageRoutes.LOGIN}?redirect=${pageRoutes.WISHLIST}`}
            className="text-primary underline underline-offset-4"
          >
            Sign in
          </Link>{" "}
          to keep your wishlist across devices.
        </p>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
        {items.map((item) => (
          <div
            key={item.product_id}
            className="group relative flex flex-col overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border/60 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <Link
              href={`/product/${item.slug}`}
              className="relative block aspect-square overflow-hidden bg-secondary"
            >
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <span className="font-display text-2xl text-muted-foreground">
                    T
                  </span>
                </div>
              )}
            </Link>
            <button
              type="button"
              onClick={() => remove(item.product_id)}
              aria-label={`Remove ${item.name}`}
              className="absolute right-3 top-3 z-10 inline-flex size-8 items-center justify-center rounded-full bg-background/80 text-foreground shadow-sm backdrop-blur transition hover:bg-background hover:text-destructive"
            >
              <Trash2 className="size-4" />
            </button>

            <div className="flex flex-1 flex-col p-4">
              <h3 className="line-clamp-1 text-sm font-medium">
                <Link href={`/product/${item.slug}`} className="hover:underline">
                  {item.name}
                </Link>
              </h3>
              <Price
                className="mt-1.5 text-[15px] font-semibold"
                price={item.price}
                effectivePrice={item.effective_price}
                onSale={item.on_sale}
              />
              <button
                type="button"
                onClick={() => addToBag(item)}
                className="mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-primary text-sm font-medium text-primary-foreground transition hover:opacity-90"
              >
                <ShoppingBag className="size-4" /> Add to bag
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
