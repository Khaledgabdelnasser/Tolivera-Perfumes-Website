"use client";

import Link from "next/link";
import { Lock, ShoppingBag, Trash2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "@/components/shared/quantity-stepper";
import { SafeImage } from "@/components/shared/safe-image";
import { EmptyState } from "@/components/shared/empty-state";
import { useCart } from "@/components/providers";
import { formatPrice } from "@/lib/helpers";
import { pageRoutes, productPath } from "@/constants";
import type { CartItem } from "@/lib/types";

function CartLine({ item }: { item: CartItem }) {
  const { updateItem, removeItem, pendingId, closeCart } = useCart();
  const pending = pendingId === item.product_id;
  const currency = item.product.currency;
  const maxQty = item.product.quantity > 0 ? item.product.quantity : 999;

  return (
    <div className={pending ? "flex gap-3 opacity-60" : "flex gap-3"}>
      <Link
        href={productPath(item.product.slug || item.product_id)}
        onClick={closeCart}
        className="shrink-0"
      >
        <SafeImage
          src={item.product.images?.[0]}
          alt={item.product.name}
          wrapperClassName="size-20 rounded-md border border-border"
        />
      </Link>

      <div className="flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={productPath(item.product.slug || item.product_id)}
            onClick={closeCart}
            className="line-clamp-2 text-sm font-medium text-foreground hover:text-primary"
          >
            {item.product.name}
          </Link>
          <button
            type="button"
            onClick={() => removeItem(item)}
            aria-label={`Remove ${item.product.name}`}
            className="text-muted-foreground transition-colors hover:text-destructive"
          >
            <Trash2 className="size-4" />
          </button>
        </div>

        {item.size && (
          <p className="mt-0.5 text-xs text-muted-foreground">Size: {item.size}</p>
        )}

        <p className="mt-0.5 text-sm text-muted-foreground">
          {formatPrice(item.unit_price, currency)}
        </p>

        <div className="mt-auto flex items-center justify-between pt-2">
          <QuantityStepper
            size="sm"
            value={item.quantity}
            min={1}
            max={maxQty}
            disabled={pending}
            onChange={(quantity) => updateItem(item, quantity)}
          />
          <span className="text-sm font-semibold text-foreground">
            {formatPrice(item.line_total, currency)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function CartDrawer() {
  const { cart, itemCount, isOpen, setOpen, closeCart } = useCart();
  const items = cart?.items ?? [];
  const currency = items[0]?.product.currency ?? "AED";

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border px-5 py-4">
          <SheetTitle className="flex items-center gap-2 font-serif text-lg">
            Your cart
            <span className="text-sm font-normal text-muted-foreground">
              ({itemCount})
            </span>
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Discover our collection and add your favourite fragrances."
            action={
              <Button asChild className="label-caps" onClick={closeCart}>
                <Link href={pageRoutes.SHOP}>Shop the collection</Link>
              </Button>
            }
            className="flex-1"
          />
        ) : (
          <>
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
              {items.map((item) => (
                <CartLine key={item.id} item={item} />
              ))}
            </div>

            <div className="space-y-4 border-t border-border px-5 py-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-base font-semibold text-foreground">
                  {formatPrice(cart?.items_total ?? 0, currency)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Shipping &amp; taxes calculated at checkout.
              </p>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="label-caps w-full"
                onClick={closeCart}
              >
                <Link href={pageRoutes.CART}>View cart</Link>
              </Button>
              <Button
                asChild
                size="lg"
                className="label-caps w-full"
                onClick={closeCart}
              >
                <Link href={pageRoutes.CHECKOUT}>Checkout</Link>
              </Button>
              <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <Lock className="size-3.5" />
                Secure checkout
              </p>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
