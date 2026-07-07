"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, Gift, Heart, ShoppingBag, X } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { QuantityStepper } from "@/components/shared/quantity-stepper";
import { SafeImage } from "@/components/shared/safe-image";
import { EmptyState } from "@/components/shared/empty-state";
import { ProductCarousel } from "@/components/routes/home/product-carousel";
import { useCart, useWishlist } from "@/components/providers";
import { formatPrice } from "@/lib/helpers";
import { cn } from "@/lib/utils";
import { pageRoutes, productPath } from "@/constants";
import type { CartItem, Product } from "@/lib/types";
import { OrderSummary } from "./order-summary";

function CartLine({ item }: { item: CartItem }) {
  const { updateItem, removeItem, pendingId } = useCart();
  const { isWishlisted, toggle } = useWishlist();
  const pending = pendingId === item.product_id;
  const currency = item.product.currency;
  const maxQty = item.product.quantity > 0 ? item.product.quantity : 999;
  const saved = isWishlisted(item.product_id);
  const href = item.product.id.startsWith("demo-")
    ? pageRoutes.SHOP
    : productPath(item.product.slug || item.product_id);

  return (
    <div
      className={cn(
        "relative flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:gap-5",
        pending && "opacity-60",
      )}
    >
      <div className="flex flex-1 items-center gap-4">
        <Link
          href={href}
          className="shrink-0 overflow-hidden rounded-lg bg-secondary"
        >
          <SafeImage
            src={item.product.images?.[0]}
            alt={item.product.name}
            fit="contain"
            wrapperClassName="size-24 p-2"
          />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <Link
              href={href}
              className="font-serif text-lg font-medium text-foreground transition-colors hover:text-primary"
            >
              {item.product.name}
            </Link>
            <button
              type="button"
              onClick={() => toggle(item.product_id)}
              aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
              aria-pressed={saved}
              className="mt-1 text-muted-foreground transition-colors hover:text-destructive"
            >
              <Heart
                className={cn("size-4", saved && "fill-destructive text-destructive")}
              />
            </button>
          </div>
          {item.size && (
            <p className="mt-1 text-sm text-muted-foreground">{item.size}</p>
          )}
          <p className="mt-1 text-base font-medium text-foreground">
            {formatPrice(item.unit_price, currency)}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-6 sm:justify-end sm:gap-8">
        <QuantityStepper
          value={item.quantity}
          min={1}
          max={maxQty}
          disabled={pending}
          onChange={(quantity) => updateItem(item, quantity)}
        />
        <span className="min-w-20 text-right text-lg font-semibold text-foreground">
          {formatPrice(item.line_total, currency)}
        </span>
      </div>

      <button
        type="button"
        onClick={() => removeItem(item)}
        aria-label={`Remove ${item.product.name}`}
        className="absolute right-3 top-3 text-muted-foreground transition-colors hover:text-destructive sm:static sm:ml-1"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

/** Collapsible "add a gift note" row — cosmetic (no backend field yet). */
function GiftNote() {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-border bg-card">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 p-4 text-left"
      >
        <Gift className="size-5 shrink-0 text-primary" />
        <span className="flex-1">
          <span className="block font-medium text-foreground">Add a gift note</span>
          <span className="block text-sm text-muted-foreground">
            Make your gift extra special
          </span>
        </span>
        <ChevronRight
          className={cn(
            "size-5 shrink-0 text-muted-foreground transition-transform",
            open && "rotate-90",
          )}
        />
      </button>
      {open && (
        <div className="px-4 pb-4">
          <Textarea
            placeholder="Write a short message to include with your order…"
            rows={3}
            maxLength={250}
          />
        </div>
      )}
    </div>
  );
}

export function CartView({ recommended }: { recommended: Product[] }) {
  const { cart, itemCount } = useCart();
  const items = cart?.items ?? [];

  return (
    <div className="container py-8">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={pageRoutes.HOME}>Home</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Cart</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Discover our collection and add your favourite fragrances."
          className="mt-10"
          action={
            <Button asChild className="label-caps">
              <Link href={pageRoutes.SHOP}>Shop the collection</Link>
            </Button>
          }
        />
      ) : (
        <div className="mt-6 gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div>
            <div className="flex items-center justify-between gap-4">
              <h1 className="font-serif text-3xl font-semibold uppercase tracking-tight text-foreground">
                Your Cart{" "}
                <span className="text-muted-foreground">({itemCount})</span>
              </h1>
              <Link
                href={pageRoutes.SHOP}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
              >
                Continue Shopping
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="mt-6 space-y-4">
              {items.map((item) => (
                <CartLine key={item.id} item={item} />
              ))}
            </div>

            <div className="mt-4">
              <GiftNote />
            </div>
          </div>

          <div className="mt-8 lg:sticky lg:top-24 lg:mt-0">
            <OrderSummary cart={cart} />
          </div>
        </div>
      )}

      {recommended.length > 0 && (
        <div className="mt-16">
          <ProductCarousel title="You may also like" products={recommended} />
        </div>
      )}
    </div>
  );
}
