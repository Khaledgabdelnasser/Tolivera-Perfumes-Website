import Link from "next/link";
import Image from "next/image";

import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";
import { Price } from "./price";
import { Rating } from "./rating";
import { WishlistHeart } from "./wishlist-heart";
import { QuickAddButton } from "./quick-add-button";

/**
 * Bordered "storefront" product card (image-1 / image-2 style): framed image
 * with wishlist + sale/new badges, then name, rating, price, and a persistent
 * full-width add-to-bag button (always visible, not hover-revealed).
 */
export function ProductCardClassic({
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
  const href = `/product/${product.slug}`;

  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border/60 transition duration-300 hover:-translate-y-0.5 hover:shadow-md hover:ring-border",
        className
      )}
    >
      <div className="relative aspect-square overflow-hidden bg-secondary">
        {primary ? (
          <Link href={href} aria-label={product.name}>
            <Image
              src={primary}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              className="object-cover transition duration-700 ease-out group-hover:scale-105"
            />
            {secondary && (
              <Image
                src={secondary}
                alt=""
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                className="object-cover opacity-0 transition duration-700 ease-out group-hover:scale-105 group-hover:opacity-100"
              />
            )}
          </Link>
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="font-display text-3xl text-muted-foreground">T</span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5">
          {product.on_sale && product.discount_percent ? (
            <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-accent-foreground shadow-sm">
              −{product.discount_percent}%
            </span>
          ) : null}
          {product.isNew ? (
            <span className="rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-medium text-foreground shadow-sm backdrop-blur">
              New
            </span>
          ) : null}
        </div>

        <WishlistHeart product={product} className="absolute right-3 top-3 z-10 shadow-sm" />

        {soldOut && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/60">
            <span className="rounded-full bg-background px-3 py-1 text-xs font-medium uppercase tracking-wide">
              Sold out
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        {product.category?.name && (
          <p className="truncate text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            {product.category.name}
          </p>
        )}

        <h3 className="mt-1 line-clamp-1 text-sm font-medium text-foreground">
          <Link href={href} className="hover:underline">
            {product.name}
          </Link>
        </h3>

        <div className="mt-1.5 min-h-5">
          {product.rating_count > 0 ? (
            <Rating value={product.rating_avg} count={product.rating_count} />
          ) : (
            <span className="text-xs text-muted-foreground">New arrival</span>
          )}
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          <Price
            className="text-[15px] font-semibold"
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

        <div className="mt-4">
          {soldOut ? (
            <button
              type="button"
              disabled
              className="w-full rounded-full bg-secondary py-2.5 text-xs font-medium text-muted-foreground"
            >
              Sold out
            </button>
          ) : (
            <QuickAddButton
              product={product}
              className="h-10 w-full bg-primary text-primary-foreground hover:opacity-90"
            />
          )}
        </div>
      </div>
    </article>
  );
}
