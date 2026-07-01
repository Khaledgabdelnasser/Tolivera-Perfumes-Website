import Link from "next/link";
import Image from "next/image";

import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";
import { Price } from "./price";
import { Rating } from "./rating";
import { WishlistHeart } from "./wishlist-heart";
import { QuickAddButton } from "./quick-add-button";
import { QuickViewButton } from "./quick-view";

/**
 * Editorial product card with modern e-commerce affordances:
 *  - dual-image hover (cross-fade + gentle zoom) with a soft hover lift,
 *  - a discount badge and a frosted wishlist heart,
 *  - a slide-up "Add to bag" bar — always visible on touch, reveal-on-hover on desktop.
 *
 * Uses the stretched-link pattern: a transparent link overlay (z-10) makes the
 * whole card clickable while the heart and add bar (z-20) stay interactive.
 */
export function ProductCard({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const soldOut = product.quantity <= 0;
  const lowStock = !soldOut && product.quantity <= 5;
  const primary = product.images?.[0];
  const secondary = product.images?.[1];

  return (
    <article className={cn("group relative", className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-secondary transition-shadow duration-500 group-hover:shadow-lg">
        {primary ? (
          <Image
            src={primary}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="font-display text-3xl text-muted-foreground">T</span>
          </div>
        )}
        {secondary && (
          <Image
            src={secondary}
            alt=""
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover opacity-0 transition duration-700 ease-out group-hover:scale-105 group-hover:opacity-100"
          />
        )}

        {/* Badge stack */}
        <div className="absolute left-3 top-3 z-20 flex flex-col items-start gap-1.5">
          {product.on_sale && product.discount_percent ? (
            <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-accent-foreground">
              −{product.discount_percent}%
            </span>
          ) : null}
          {product.isNew ? (
            <span className="rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-medium text-foreground backdrop-blur">
              New
            </span>
          ) : null}
        </div>

        {/* Hover actions: wishlist (always visible) + quick view (reveal on hover) */}
        <div className="absolute right-3 top-3 z-20 flex flex-col gap-2">
          <WishlistHeart product={product} className="shadow-sm" />
          <QuickViewButton
            product={product}
            className="shadow-sm transition duration-300 sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
          />
        </div>

        {/* Add-to-bag bar: always on for touch, reveal on hover for pointer devices */}
        {!soldOut && (
          <div className="absolute inset-x-3 bottom-3 z-20 translate-y-0 opacity-100 transition duration-300 ease-out sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
            <QuickAddButton product={product} className="h-10 w-full shadow-sm" />
          </div>
        )}

        {soldOut && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/60">
            <span className="rounded-full bg-background px-3 py-1 text-xs font-medium uppercase tracking-wide">
              Sold out
            </span>
          </div>
        )}
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between gap-2">
          {product.category?.name && (
            <p className="truncate text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              {product.category.name}
            </p>
          )}
          {product.rating_count > 0 && (
            <Rating
              value={product.rating_avg}
              count={product.rating_count}
              showCount={false}
              className="shrink-0"
            />
          )}
        </div>

        <h3 className="mt-1 line-clamp-1 text-sm font-medium text-foreground">
          {product.name}
        </h3>

        <div className="mt-1.5 flex items-center justify-between gap-2">
          <Price
            className="text-sm"
            price={product.price}
            effectivePrice={product.effective_price}
            onSale={product.on_sale}
          />
          {lowStock && (
            <span className="shrink-0 text-[11px] font-medium text-accent">
              Only {product.quantity} left
            </span>
          )}
        </div>
      </div>

      {/* Stretched link — below the interactive controls (z-10). */}
      <Link
        href={`/product/${product.slug}`}
        className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="sr-only">{product.name}</span>
      </Link>
    </article>
  );
}
