import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";
import { Price } from "./price";
import { WishlistHeart } from "./wishlist-heart";
import { QuickAddButton } from "./quick-add-button";
import { ShareButton } from "./share-button";

/**
 * Editorial "luxury" product card for the collection grid.
 *
 *  - 4:5 image (~80% of the card) with a dual-image crossfade (bottle →
 *    lifestyle) and a slow zoom on hover,
 *  - the whole card lifts on hover (translateY(-8px)) with a soft shadow,
 *  - hover-revealed actions (wishlist · quick view · quick add) that rise into
 *    place; the add bar stays visible on touch,
 *  - restrained content: fragrance family • type, serif name, a short scent
 *    line, price.
 *
 * Stretched-link pattern keeps the whole card clickable while the action
 * controls (z-20) stay interactive.
 */
export function LuxuryProductCard({
  product,
  className,
  priority = false,
  action,
}: {
  product: Product;
  className?: string;
  priority?: boolean;
  /**
   * Overrides the top-right control (defaults to the wishlist heart) — e.g. a
   * remove button on the wishlist page.
   */
  action?: ReactNode;
}) {
  const soldOut = product.quantity <= 0;
  const lowStock = !soldOut && product.quantity <= 5;
  const primary = product.images?.[0];
  const secondary = product.images?.[1];
  const family = product.category?.name;
  const type = product.sub_category?.name;

  return (
    <article
      className={cn(
        "group relative transition-transform duration-500 ease-out hover:-translate-y-2",
        className
      )}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-secondary shadow-sm ring-1 ring-border/40 transition-shadow duration-500 group-hover:shadow-xl">
        {primary ? (
          <Image
            src={primary}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="font-display text-4xl text-muted-foreground">T</span>
          </div>
        )}
        {secondary && (
          <Image
            src={secondary}
            alt=""
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover opacity-0 transition-all duration-[900ms] ease-out group-hover:scale-105 group-hover:opacity-100"
          />
        )}

        {/* Badges */}
        <div className="absolute left-3 top-3 z-20 flex flex-col items-start gap-1.5">
          {product.on_sale && product.discount_percent ? (
            <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-accent-foreground">
              −{product.discount_percent}%
            </span>
          ) : null}
          {product.isNew ? (
            <span className="rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-medium text-foreground backdrop-blur">
              New
            </span>
          ) : null}
        </div>

        {/* Top-right actions: wishlist heart (or a caller-supplied override,
            e.g. remove-from-wishlist) + share (reveal, rises up) */}
        <div className="absolute right-3 top-3 z-20 flex flex-col gap-2">
          {action ?? <WishlistHeart product={product} className="shadow-sm" />}
          <ShareButton
            product={product}
            className="shadow-sm transition-all duration-300 sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
          />
        </div>

        {/* Quick add bar — always on for touch, rises into view on hover */}
        {!soldOut ? (
          <div className="absolute inset-x-3 bottom-3 z-20 translate-y-0 opacity-100 transition-all duration-300 ease-out sm:translate-y-3 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
            <QuickAddButton product={product} className="h-11 w-full shadow-md" />
          </div>
        ) : (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/55">
            <span className="rounded-full bg-card px-3 py-1 text-xs font-medium uppercase tracking-wide">
              Sold out
            </span>
          </div>
        )}
      </div>

      {/* Content (~20%) */}
      <div className="mt-4 px-0.5">
        {family && (
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            {family}
            {type && (
              <>
                <span className="mx-1.5 text-accent">•</span>
                {type}
              </>
            )}
          </p>
        )}

        <h3 className="mt-1.5 font-display text-xl font-medium leading-tight tracking-tight text-foreground">
          {product.name}
        </h3>

        {product.description && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {product.description}
          </p>
        )}

        <div className="mt-3 flex items-center justify-between gap-2">
          <Price
            className="text-base"
            price={product.price}
            effectivePrice={product.effective_price}
            onSale={product.on_sale}
            discountPercent={product.discount_percent ?? undefined}
          />
          {lowStock && (
            <span className="shrink-0 text-[11px] font-medium text-[var(--brass-600)]">
              Only {product.quantity} left
            </span>
          )}
        </div>
      </div>

      {/* Stretched link — beneath the interactive controls (z-10). */}
      <Link
        href={`/product/${product.slug}`}
        className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="sr-only">{product.name}</span>
      </Link>
    </article>
  );
}
