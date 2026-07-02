"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { pageRoutes } from "@/constants";
import type { Category, Product } from "@/lib/types";
import {
  useWishlist,
  type WishlistLine,
} from "@/components/providers/wishlist-provider";
import { LuxuryProductCard } from "@/components/commerce/luxury-product-card";
import { ProductCardSkeleton } from "@/components/commerce/product-card-skeleton";
import { WishlistHeader } from "./wishlist-header";
import { WishlistToolbar, type WishlistSort } from "./wishlist-toolbar";
import { WishlistRemoveButton } from "./wishlist-remove-button";
import { WishlistEmpty } from "./wishlist-empty";
import { WishlistBenefits } from "./wishlist-benefits";

/**
 * Adapts a wishlist snapshot to the shape LuxuryProductCard expects. Stock
 * isn't stored on wishlist lines, so we assume the item is available (quick-add
 * is re-validated server-side); rating and sub-category aren't shown on the card.
 */
function productFromLine(line: WishlistLine): Product {
  return {
    id: line.product_id,
    name: line.name,
    slug: line.slug,
    description: line.description ?? null,
    price: line.price,
    currency: "",
    discount_percent: null,
    effective_price: line.effective_price,
    on_sale: line.on_sale,
    quantity: 99,
    is_active: true,
    images: line.image ? [line.image] : [],
    category_id: "",
    sub_category_id: null,
    rating_avg: 0,
    rating_count: 0,
    sold_count: 0,
    category: line.category ? ({ name: line.category } as Category) : undefined,
  };
}

export function WishlistView({ recommended = [] }: { recommended?: Product[] }) {
  const { items, count, status } = useWishlist();
  const [sort, setSort] = useState<WishlistSort>("recent");

  const sorted = useMemo(() => {
    const list = [...items];
    switch (sort) {
      case "price_asc":
        return list.sort((a, b) => a.effective_price - b.effective_price);
      case "price_desc":
        return list.sort((a, b) => b.effective_price - a.effective_price);
      case "name":
        return list.sort((a, b) => a.name.localeCompare(b.name));
      default:
        return list; // recent — items are already newest-first
    }
  }, [items, sort]);

  const hasItems = status === "ready" && items.length > 0;

  return (
    <div className={cn("space-y-10 sm:space-y-14", hasItems && "pb-24 lg:pb-0")}>
      <WishlistHeader items={items} />

      {status === "loading" ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <WishlistEmpty />
      ) : (
        <>
          {/* Insight banner */}
          <div className="flex flex-col gap-3 rounded-3xl bg-secondary/40 p-5 sm:flex-row sm:items-center sm:gap-4 sm:p-6">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-card text-primary ring-1 ring-border/60">
              <Sparkles className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">
                Love a fragrance?
              </p>
              <p className="text-sm text-muted-foreground">
                Add it to your bag before it&apos;s gone.
              </p>
            </div>
            <Link
              href={pageRoutes.SHOP}
              className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Shop all fragrances
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <WishlistToolbar count={count} sort={sort} onSort={setSort} />

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
            {sorted.map((line) => (
              <LuxuryProductCard
                key={line.product_id}
                product={productFromLine(line)}
                action={
                  <WishlistRemoveButton
                    productId={line.product_id}
                    name={line.name}
                  />
                }
              />
            ))}
          </div>
        </>
      )}

      {/* Recommendations */}
      {recommended.length > 0 && (
        <section>
          <div className="mb-6 text-center sm:mb-8">
            <p className="flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
              <span className="size-1.5 rounded-full bg-accent" />
              For you
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              You may also like
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
            {recommended.slice(0, 4).map((product) => (
              <LuxuryProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      <WishlistBenefits />

      {/* Mobile sticky action bar */}
      {hasItems && (
        <div className="fixed inset-x-0 bottom-16 z-30 border-t border-border bg-background/95 backdrop-blur lg:hidden">
          <div className="container flex items-center justify-between gap-3 py-3">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{count}</span>{" "}
              {count === 1 ? "fragrance" : "fragrances"} saved
            </p>
            <Link
              href={pageRoutes.SHOP}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground"
            >
              Continue shopping
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
