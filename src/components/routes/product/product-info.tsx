"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, RefreshCw, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/shared/price";
import { Rating } from "@/components/shared/rating";
import { QuantityStepper } from "@/components/shared/quantity-stepper";
import { useCart, useWishlist } from "@/components/providers";
import { pageRoutes } from "@/constants";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

const ASSURANCES = [
  { icon: Truck, title: "Free Delivery", description: "On orders over AED 250" },
  { icon: ShieldCheck, title: "Secure Payment", description: "100% secure checkout" },
  { icon: RefreshCw, title: "Easy Returns", description: "Hassle free returns" },
];

export function ProductInfo({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem, pendingId, closeCart } = useCart();
  const { isWishlisted, toggle } = useWishlist();

  // Real size variants (each with its own price + stock); empty when the
  // product has none, in which case we fall back to the product-level price.
  const variants = (product.variants ?? []).filter((v) => v.is_active);
  const hasVariants = variants.length > 0;

  const [variantId, setVariantId] = useState(() => variants[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);

  const selected = variants.find((v) => v.id === variantId) ?? variants[0] ?? null;

  const price = selected?.effective_price ?? product.effective_price;
  const original = selected
    ? selected.on_sale
      ? selected.price
      : null
    : product.on_sale
      ? product.price
      : null;
  const stock = selected ? selected.quantity : product.quantity;

  const saved = isWishlisted(product.id);
  const pending = pendingId === product.id;
  const outOfStock = stock <= 0;
  const maxQty = stock > 0 ? stock : 1;
  const eyebrow = product.rating_count >= 50 ? "Best Seller" : "Tolivera Perfumes";

  const add = () =>
    addItem(product.id, quantity, {
      product,
      variantId: selected?.id,
      size: selected?.size,
      unitPrice: selected?.effective_price,
    });

  const buyNow = async () => {
    await add();
    closeCart();
    router.push(pageRoutes.CHECKOUT);
  };

  return (
    <div className="flex flex-col">
      <p className="eyebrow mb-3 text-primary">{eyebrow}</p>

      <h1 className="font-serif text-3xl font-semibold text-foreground md:text-4xl">
        {product.name}
      </h1>

      <div className="mt-3">
        {product.rating_count > 0 ? (
          <Rating
            value={product.rating_avg}
            count={product.rating_count}
            countStyle="labelled"
          />
        ) : (
          <span className="text-sm text-muted-foreground">No reviews yet</span>
        )}
      </div>

      <Price
        size="xl"
        value={price}
        original={original}
        currency={product.currency}
        className="mt-5"
      />

      {product.description && (
        <p className="mt-4 max-w-prose text-sm leading-relaxed text-muted-foreground">
          {product.description}
        </p>
      )}

      {hasVariants && (
        <div className="mt-7">
          <p className="label-caps mb-3 text-muted-foreground">Size</p>
          <div className="flex flex-wrap gap-2">
            {variants.map((variant) => {
              const soldOut = variant.quantity <= 0;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => {
                    setVariantId(variant.id);
                    setQuantity(1);
                  }}
                  aria-pressed={variant.id === variantId}
                  disabled={soldOut}
                  className={cn(
                    "rounded-md border px-5 py-2 text-sm font-medium transition-colors",
                    variant.id === variantId
                      ? "border-primary bg-accent text-primary"
                      : "border-border text-foreground hover:border-primary/40",
                    soldOut && "cursor-not-allowed line-through opacity-40",
                  )}
                >
                  {variant.size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-7">
        <p className="label-caps mb-3 text-muted-foreground">Quantity</p>
        <div className="flex items-center gap-4">
          <QuantityStepper
            value={quantity}
            onChange={setQuantity}
            max={maxQty}
            disabled={outOfStock}
          />
          {!outOfStock && stock <= 10 && (
            <p className="text-xs text-destructive">Only {stock} left in stock</p>
          )}
        </div>
      </div>

      <div className="mt-7 space-y-3">
        <Button
          size="lg"
          className="label-caps h-12 w-full"
          disabled={outOfStock || pending}
          onClick={add}
        >
          <ShoppingBag className="size-4" />
          {outOfStock ? "Sold out" : "Add to cart"}
        </Button>

        <Button
          size="lg"
          variant="outline"
          className="label-caps h-12 w-full"
          disabled={outOfStock || pending}
          onClick={buyNow}
        >
          Buy now
        </Button>

        <button
          type="button"
          onClick={() => toggle(product.id)}
          aria-pressed={saved}
          className="mx-auto flex items-center gap-2 pt-1 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <Heart className={cn("size-4", saved && "fill-destructive text-destructive")} />
          {saved ? "Saved to wishlist" : "Add to wishlist"}
        </button>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-3 border-t border-border pt-6">
        {ASSURANCES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex flex-col items-center gap-1.5 text-center"
            >
              <span className="grid size-10 place-items-center rounded-full bg-accent text-primary">
                <Icon className="size-5" />
              </span>
              <p className="text-xs font-semibold leading-tight text-foreground">
                {item.title}
              </p>
              <p className="text-[0.68rem] leading-tight text-muted-foreground">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
