"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Share2, ShoppingBag, ShoppingCart, X } from "lucide-react";
import { toast } from "sonner";
import { getWishlist } from "@/lib/api/wishlist";
import { useAuth, useCart, useWishlist } from "@/components/providers";
import { ProductCardSkeleton } from "@/components/shared/product-card";
import { SafeImage } from "@/components/shared/safe-image";
import { Price } from "@/components/shared/price";
import { Rating } from "@/components/shared/rating";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { DEMO_PRODUCTS, pageRoutes, productPath } from "@/constants";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

/** Guest wishlists store only ids; resolve the demo/showroom ones to full products. */
const DEMO_BY_ID = new Map(DEMO_PRODUCTS.map((product) => [product.id, product]));

function WishlistCard({ product }: { product: Product }) {
  const { addItem, pendingId } = useCart();
  const { toggle } = useWishlist();
  const pending = pendingId === product.id;
  const outOfStock = product.quantity <= 0;
  const href = product.id.startsWith("demo-")
    ? pageRoutes.SHOP
    : productPath(product.slug || product.id);

  const remove = () => toggle(product.id);
  const moveToCart = async () => {
    const variant = product.variants?.[0];
    await addItem(product.id, 1, {
      product,
      variantId: variant?.id,
      size: variant?.size,
      unitPrice: variant?.effective_price,
    });
    void toggle(product.id);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-[0_12px_40px_-24px_rgba(20,55,40,0.45)]">
      <div className="relative aspect-square overflow-hidden bg-secondary">
        <Link href={href} tabIndex={-1} aria-hidden>
          <SafeImage
            src={product.images?.[0]}
            alt={product.name}
            fit="contain"
            wrapperClassName="h-full w-full p-3"
            className="transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        <button
          type="button"
          onClick={remove}
          aria-label={`Remove ${product.name} from wishlist`}
          className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-background/80 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background hover:text-destructive"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link
          href={href}
          className="line-clamp-1 font-medium text-foreground transition-colors hover:text-primary"
        >
          {product.name}
        </Link>

        {product.rating_count > 0 && (
          <Rating value={product.rating_avg} count={product.rating_count} />
        )}

        <div className="mt-auto space-y-3 pt-1">
          <Price
            value={product.effective_price}
            original={product.on_sale ? product.price : null}
            currency={product.currency}
          />
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="label-caps flex-1"
              disabled={outOfStock || pending}
              onClick={moveToCart}
            >
              <ShoppingCart className="size-4" />
              {outOfStock ? "Sold out" : "Move to cart"}
            </Button>
            <button
              type="button"
              onClick={remove}
              aria-label="Remove from wishlist"
              className="grid size-9 shrink-0 place-items-center rounded-md border border-border text-destructive transition-colors hover:bg-destructive/10"
            >
              <Heart className="size-4 fill-destructive" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function WishlistView() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { ids, toggle } = useWishlist();
  const { addItem } = useCart();
  const [serverItems, setServerItems] = useState<Product[] | null>(null);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    let active = true;
    void getWishlist().then((res) => {
      if (active && res.data) {
        setServerItems(res.data.results.map((item) => item.product));
      }
    });
    return () => {
      active = false;
    };
  }, [authLoading, isAuthenticated]);

  const loading = authLoading || (isAuthenticated && serverItems === null);

  // Auth: real wishlist filtered by the live id set (reflects optimistic removals).
  // Guest: resolve saved ids against the demo showroom.
  const products = isAuthenticated
    ? (serverItems ?? []).filter((product) => ids.has(product.id))
    : [...ids]
        .map((id) => DEMO_BY_ID.get(id))
        .filter((product): product is Product => Boolean(product));

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Wishlist link copied to clipboard.");
    } catch {
      toast.error("Couldn’t copy the link.");
    }
  };

  const moveAllToCart = async () => {
    for (const product of products) {
      const variant = product.variants?.[0];
      await addItem(product.id, 1, {
        product,
        variantId: variant?.id,
        size: variant?.size,
        unitPrice: variant?.effective_price,
      });
      void toggle(product.id);
    }
    toast.success("Moved everything to your cart.");
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          // eslint-disable-next-line react/no-array-index-key -- static skeletons
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="Your wishlist is empty"
        description="Tap the heart on any fragrance to save it here for later."
        action={
          <Button asChild className="label-caps">
            <Link href={pageRoutes.SHOP}>Discover fragrances</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <Heart className="size-7 shrink-0 text-primary" />
            <h1 className="font-serif text-3xl font-semibold uppercase tracking-tight text-foreground">
              My Wishlist{" "}
              <span className="text-muted-foreground">({products.length})</span>
            </h1>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Your favourite fragrances, all in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" onClick={share} className="label-caps">
            <Share2 className="size-4" />
            Share Wishlist
          </Button>
          <Button onClick={moveAllToCart} className="label-caps">
            <ShoppingBag className="size-4" />
            Move All to Cart
          </Button>
        </div>
      </div>

      <div
        className={cn(
          "mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3",
        )}
      >
        {products.map((product) => (
          <WishlistCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
