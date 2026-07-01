"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Heart, Plus } from "lucide-react";
import { toast } from "sonner";

import { pageRoutes } from "@/constants";
import { useCart } from "@/components/providers/cart-provider";
import type { WishlistLine } from "@/components/providers/wishlist-provider";
import { Price } from "@/components/commerce/price";

/** Wishlist preview (up to 3 saved fragrances) with quick add. */
export function WishlistPreview({ items }: { items: WishlistLine[] }) {
  const { addBySnapshot, openMiniCart } = useCart();
  const [adding, setAdding] = useState<string | null>(null);
  const picks = items.slice(0, 3);

  async function quickAdd(line: WishlistLine) {
    setAdding(line.product_id);
    try {
      await addBySnapshot(
        {
          product_id: line.product_id,
          name: line.name,
          slug: line.slug,
          image: line.image,
          price: line.price,
          effective_price: line.effective_price,
          on_sale: line.on_sale,
        },
        1
      );
      openMiniCart();
    } catch {
      toast.error("Couldn't add to your bag.");
    } finally {
      setAdding(null);
    }
  }

  return (
    <section>
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
          Saved fragrances
        </h2>
        {picks.length > 0 && (
          <Link
            href={pageRoutes.WISHLIST}
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-primary"
          >
            View wishlist
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>

      {picks.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border px-6 py-12 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-secondary text-muted-foreground">
            <Heart className="size-5" />
          </span>
          <p className="mt-4 font-display text-lg">No saved fragrances yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Tap the heart on any fragrance to save it here.
          </p>
          <Link
            href={pageRoutes.SHOP}
            className="mt-5 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition hover:opacity-90"
          >
            Explore fragrances
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {picks.map((line) => (
            <div
              key={line.product_id}
              className="group rounded-3xl border border-border bg-card p-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <Link
                href={`/product/${line.slug}`}
                className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-secondary"
              >
                {line.image && (
                  <Image
                    src={line.image}
                    alt={line.name}
                    fill
                    sizes="(max-width: 640px) 40vw, 200px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
              </Link>
              <div className="px-1 pt-3">
                <h3 className="truncate text-sm font-medium">
                  <Link href={`/product/${line.slug}`} className="hover:underline">
                    {line.name}
                  </Link>
                </h3>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <Price
                    className="text-sm"
                    price={line.price}
                    effectivePrice={line.effective_price}
                    onSale={line.on_sale}
                  />
                  <button
                    type="button"
                    onClick={() => quickAdd(line)}
                    disabled={adding === line.product_id}
                    aria-label={`Add ${line.name} to bag`}
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
