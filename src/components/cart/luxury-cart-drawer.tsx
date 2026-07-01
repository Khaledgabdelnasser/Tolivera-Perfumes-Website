"use client";

import Link from "next/link";
import { Lock, ShieldCheck } from "lucide-react";

import { formatEGP } from "@/lib/utils";
import { pageRoutes } from "@/constants";
import { useCart } from "@/components/providers/cart-provider";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { LuxuryCartItem } from "./luxury-cart-item";
import { EmptyCartState } from "./empty-cart-state";
import { BenefitsRow } from "./luxury-order-summary";

/**
 * Luxury cart drawer (520px). Replaces the generic mini-cart: an editorial
 * header with trust cues, a roomy item list, and a footer with the benefits
 * strip, a compact summary, and a 56px "Proceed Securely" CTA. The slide-in is
 * handled natively by the Sheet (no animation library).
 */
export function LuxuryCartDrawer() {
  const { cart, miniCartOpen, closeMiniCart, updateItem, removeItem } = useCart();
  const lines = cart?.lines ?? [];
  const fragranceCount = lines.length;

  const shippingKnown = cart?.shipping_fee != null;
  const total = shippingKnown ? cart!.total_amount : cart?.items_total ?? 0;

  return (
    <Sheet open={miniCartOpen} onOpenChange={(open) => !open && closeMiniCart()}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 p-0 sm:max-w-[520px]"
      >
        <SheetHeader className="border-b border-border px-6 py-5">
          <SheetTitle className="font-display text-2xl font-semibold tracking-tight">
            Your selection
          </SheetTitle>
          <SheetDescription className="sr-only">
            Review the fragrances in your bag and proceed to secure checkout.
          </SheetDescription>
          <p className="text-sm text-muted-foreground">
            {fragranceCount === 0
              ? "No fragrances yet"
              : `${fragranceCount} ${fragranceCount === 1 ? "fragrance" : "fragrances"}`}
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="size-3.5 text-accent" />
              Secure checkout
            </span>
            <span className="text-border">·</span>
            <span>Cash on delivery available</span>
          </p>
        </SheetHeader>

        {lines.length === 0 ? (
          <div className="flex flex-1 items-center justify-center">
            <EmptyCartState onExplore={closeMiniCart} />
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6">
              <ul className="divide-y divide-border/70">
                {lines.map((line) => (
                  <li key={line.product_id} className="py-5">
                    <LuxuryCartItem
                      line={line}
                      onUpdate={updateItem}
                      onRemove={removeItem}
                      onNavigate={closeMiniCart}
                    />
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-border px-6 py-5">
              <BenefitsRow className="mb-4" />

              <dl className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="font-medium">{formatEGP(cart!.items_total)}</dd>
                </div>
                {cart!.discount_total > 0 && (
                  <div className="flex items-center justify-between">
                    <dt className="text-muted-foreground">Discount</dt>
                    <dd className="font-medium">
                      − {formatEGP(cart!.discount_total)}
                    </dd>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Shipping</dt>
                  <dd className="text-muted-foreground">
                    {!shippingKnown
                      ? "At checkout"
                      : cart!.shipping_fee === 0
                        ? "Free"
                        : formatEGP(cart!.shipping_fee!)}
                  </dd>
                </div>
              </dl>

              <div className="mt-3 flex items-end justify-between border-t border-border pt-3">
                <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Total
                </span>
                <span className="font-display text-2xl font-semibold tracking-tight">
                  {formatEGP(total)}
                </span>
              </div>

              <Link
                href={pageRoutes.CHECKOUT}
                onClick={closeMiniCart}
                className="mt-4 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-primary-foreground transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Lock className="size-4" />
                Proceed securely
              </Link>
              <Link
                href={pageRoutes.CART}
                onClick={closeMiniCart}
                className="mt-2 inline-flex h-11 w-full items-center justify-center text-sm font-medium text-muted-foreground underline-offset-4 transition hover:text-foreground hover:underline"
              >
                View full bag
              </Link>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
