"use client";

import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { pageRoutes, productPath } from "@/constants";
import { cn } from "@/lib/utils";
import { discountPercent } from "@/lib/helpers";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/shared/badge/badge";
import { useCart, useWishlist } from "@/components/providers";
import { SafeImage } from "./safe-image";
import { Price } from "./price";
import { Rating } from "./rating";

interface ProductCardProps {
  product: Product;
  /** Minimal = image + name + price (New Arrivals). Otherwise show rating + add-to-cart. */
  minimal?: boolean;
  /** Force a corner ribbon, e.g. "new" for the New Arrivals rail. */
  highlight?: "new";
  /** "grid" (default) or "row" for the shop list view. */
  layout?: "grid" | "row";
  className?: string;
}

export function ProductCard({
  product,
  minimal,
  highlight,
  layout = "grid",
  className,
}: ProductCardProps) {
  const { addItem, pendingId } = useCart();
  const { isWishlisted, toggle } = useWishlist();

  // Demo showroom products have no PDP, so the image/name link falls back to the
  // shop — but the wishlist + cart buttons fire the real actions (auth-gated,
  // backend-backed) just like any product, instead of routing away.
  const isDemo = product.id.startsWith("demo-");
  const href = isDemo ? pageRoutes.SHOP : productPath(product.slug || product.id);
  const saved = isWishlisted(product.id);
  const pending = pendingId === product.id;
  const outOfStock = product.quantity <= 0;
  const off = product.on_sale
    ? discountPercent(product.price, product.effective_price)
    : null;

  const onWishlist = () => toggle(product.id);
  // Quick-add defaults to the first size variant when the product has them, so
  // variant-only products can still be added straight from the card.
  const variant = product.variants?.[0];
  const onAdd = () =>
    addItem(product.id, 1, {
      product,
      variantId: variant?.id,
      size: variant?.size,
      unitPrice: variant?.effective_price,
    });
  const isRow = layout === "row";

  const wishlistButton = (
    <button
      type="button"
      onClick={onWishlist}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      aria-pressed={saved}
      className="grid size-9 shrink-0 place-items-center rounded-md border border-border text-foreground transition-colors hover:bg-muted"
    >
      <Heart
        className={cn("size-4", saved && "fill-destructive text-destructive")}
      />
    </button>
  );

  const badges = (
    <div className="absolute left-3 top-3 flex flex-col gap-1.5">
      {highlight === "new" && (
        <Badge className="bg-accent uppercase tracking-wider text-primary">New</Badge>
      )}
      {off != null && <Badge variant="destructive">-{off}%</Badge>}
      {outOfStock && <Badge variant="secondary">Sold out</Badge>}
    </div>
  );

  const actions = !minimal && (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        className="label-caps flex-1"
        disabled={outOfStock || pending}
        onClick={onAdd}
      >
        <ShoppingBag className="size-4" />
        {outOfStock ? "Sold out" : "Add to cart"}
      </Button>
      {wishlistButton}
    </div>
  );

  if (isRow) {
    return (
      <article
        className={cn(
          "group flex gap-4 overflow-hidden rounded-xl border border-border bg-card p-3 transition-shadow hover:shadow-[0_12px_40px_-24px_rgba(20,55,40,0.45)] sm:gap-5 sm:p-4",
          className,
        )}
      >
        <div className="relative aspect-square w-28 shrink-0 overflow-hidden rounded-lg bg-secondary sm:w-40">
          <Link href={href} tabIndex={-1} aria-hidden>
            <SafeImage
              src={product.images?.[0]}
              alt={product.name}
              fit="contain"
              wrapperClassName="h-full w-full p-2"
              className="transition-transform duration-500 group-hover:scale-105"
            />
          </Link>
          {badges}
        </div>

        <div className="flex flex-1 flex-col gap-2 py-1">
          <Link
            href={href}
            className="font-medium text-foreground transition-colors hover:text-primary"
          >
            {product.name}
          </Link>
          {product.rating_count > 0 && (
            <Rating value={product.rating_avg} count={product.rating_count} />
          )}
          {product.description && (
            <p className="line-clamp-2 hidden text-sm text-muted-foreground sm:block">
              {product.description}
            </p>
          )}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-1">
            <Price
              value={product?.effective_price||product?.price}
              original={product.on_sale ? product.price : null}
              currency={product.currency}
              size="lg"
            />
            {!minimal && (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="label-caps"
                  disabled={outOfStock || pending}
                  onClick={onAdd}
                >
                  <ShoppingBag className="size-4" />
                  {outOfStock ? "Sold out" : "Add to cart"}
                </Button>
                <button
                  type="button"
                  onClick={onWishlist}
                  aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
                  aria-pressed={saved}
                  className="grid size-9 shrink-0 place-items-center rounded-md border border-border text-foreground transition-colors hover:bg-muted"
                >
                  <Heart
                    className={cn("size-4", saved && "fill-destructive text-destructive")}
                  />
                </button>
              </div>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-[0_12px_40px_-24px_rgba(20,55,40,0.45)]",
        className,
      )}
    >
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
        {badges}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link
          href={href}
          className="line-clamp-1 font-medium text-foreground transition-colors hover:text-primary"
        >
          {product.name}
        </Link>

        {!minimal && product.rating_count > 0 && (
          <Rating value={product.rating_avg} count={product.rating_count} />
        )}

        <div className="mt-auto space-y-3 pt-1">
          <Price
            value={product.effective_price}
            original={product.on_sale ? product.price : null}
            currency={product.currency}
          />
          {actions}
        </div>
      </div>
    </article>
  );
}

/** Loading placeholder that matches ProductCard's footprint. */
export function ProductCardSkeleton({ minimal }: { minimal?: boolean }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-card">
      <div className="aspect-square animate-pulse bg-secondary" />
      <div className="flex flex-col gap-3 p-4">
        <div className="h-4 w-3/4 animate-pulse rounded bg-secondary" />
        {!minimal && <div className="h-3 w-1/2 animate-pulse rounded bg-secondary" />}
        <div className="h-4 w-1/3 animate-pulse rounded bg-secondary" />
        {!minimal && <div className="h-8 w-full animate-pulse rounded bg-secondary" />}
      </div>
    </div>
  );
}
