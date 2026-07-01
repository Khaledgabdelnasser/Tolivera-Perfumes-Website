"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Eye } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Price } from "./price";
import { Rating } from "./rating";
import { QuickAddButton } from "./quick-add-button";
import { WishlistHeart } from "./wishlist-heart";

/**
 * Hover-revealed "Quick view" affordance for product cards. Opens a dialog with
 * the product's imagery, fragrance family (category), price, rating and an
 * add-to-bag action — so shoppers can decide without leaving the page.
 */
export function QuickViewButton({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const images = product.images?.length ? product.images : [];
  const [active, setActive] = useState(0);
  const soldOut = product.quantity <= 0;
  const href = `/product/${product.slug}`;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label={`Quick view ${product.name}`}
          onClick={(e) => {
            // Sit above the card's stretched link.
            e.preventDefault();
            e.stopPropagation();
          }}
          className={cn(
            "inline-flex size-9 items-center justify-center rounded-full bg-background/80 text-foreground backdrop-blur transition hover:bg-background",
            className
          )}
        >
          <Eye className="size-4" />
        </button>
      </DialogTrigger>

      <DialogContent
        aria-describedby={undefined}
        className="max-w-[calc(100%-2rem)] gap-0 overflow-hidden p-0 sm:max-w-3xl"
      >
        <div className="grid sm:grid-cols-2">
          {/* Imagery */}
          <div className="bg-secondary">
            <div className="relative aspect-[4/5] w-full">
              {images[active] ? (
                <Image
                  src={images[active]}
                  alt={product.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 384px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <span className="font-display text-4xl text-muted-foreground">
                    T
                  </span>
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 p-3">
                {images.slice(0, 4).map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    aria-label={`View image ${i + 1}`}
                    onClick={() => setActive(i)}
                    className={cn(
                      "relative size-14 overflow-hidden rounded-lg ring-1 transition",
                      i === active
                        ? "ring-2 ring-primary"
                        : "ring-border/60 hover:ring-primary/40"
                    )}
                  >
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col p-6 sm:p-7">
            {product.category?.name && (
              <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                {product.category.name}
              </p>
            )}
            <DialogTitle className="mt-1.5 font-display text-2xl font-semibold tracking-tight">
              {product.name}
            </DialogTitle>

            {product.rating_count > 0 && (
              <div className="mt-2">
                <Rating value={product.rating_avg} count={product.rating_count} />
              </div>
            )}

            <div className="mt-3">
              <Price
                className="text-xl"
                price={product.price}
                effectivePrice={product.effective_price}
                onSale={product.on_sale}
                discountPercent={product.discount_percent ?? undefined}
              />
            </div>

            {product.description && (
              <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>
            )}

            <div className="mt-auto pt-6">
              {soldOut ? (
                <div className="rounded-full bg-secondary py-3 text-center text-sm font-medium text-muted-foreground">
                  Sold out
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <QuickAddButton
                    product={product}
                    className="h-11 flex-1 bg-primary text-primary-foreground hover:opacity-90"
                  />
                  <WishlistHeart
                    product={product}
                    className="size-11 shrink-0 ring-1 ring-border/60"
                  />
                </div>
              )}
              <Link
                href={href}
                className="mt-3 inline-flex w-full items-center justify-center text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                View full details
              </Link>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
