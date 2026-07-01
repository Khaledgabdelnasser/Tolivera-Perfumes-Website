import { Fragment } from "react";
import { Mail, MessageCircle } from "lucide-react";

import { cn, formatEGP } from "@/lib/utils";
import type { Product } from "@/lib/types";
import { Price } from "@/components/commerce/price";
import { Rating } from "@/components/commerce/rating";
import { SocialIcon } from "@/components/shared/buttons/social-icon";
import { ProductPurchase } from "./product-purchase";
import { TrustIndicators } from "./trust-indicators";

/** Brand glyphs (lucide's Facebook/Twitter are deprecated) — small inline SVGs. */
function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M14 9h3l.5-3H14V4.5c0-.85.3-1.5 1.6-1.5H17.6V.2A22 22 0 0 0 15 0c-2.4 0-4 1.45-4 4.1V6H8v3h3v9h3V9z" />
    </svg>
  );
}
function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M18.9 1.5h3.3l-7.2 8.2 8.5 11.3h-6.6l-5.2-6.8-6 6.8H2.4l7.7-8.8L2 1.5h6.8l4.7 6.2zm-1.2 18h1.8L6.4 3.3H4.5z" />
    </svg>
  );
}

/**
 * Product information panel (right column of the hero). Editorial hierarchy:
 * collection eyebrow → name → family line (real category/type — the API has no
 * scent accords) → rating → price → short story → purchase → trust → meta.
 */
export function ProductInfoPanel({ product }: { product: Product }) {
  const soldOut = product.quantity <= 0;
  const family = [product.category?.name, product.sub_category?.name].filter(
    Boolean
  ) as string[];
  const sku = `TLV-${product.id.replace(/[^a-zA-Z0-9]/g, "").slice(-8).toUpperCase()}`;

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
  const productUrl = `${siteUrl}/product/${product.slug}`;
  // Include the price so plain-text shares (WhatsApp, X, email) carry a detail
  // even before the link's rich preview card loads.
  const shareText = `${product.name} — ${formatEGP(product.effective_price)} · Tolivera Perfume`;
  const enc = encodeURIComponent;
  const shareLinks = [
    {
      label: "Share on Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${enc(productUrl)}`,
      icon: FacebookIcon,
    },
    {
      label: "Share on X",
      href: `https://twitter.com/intent/tweet?url=${enc(productUrl)}&text=${enc(shareText)}`,
      icon: XIcon,
    },
    {
      label: "Share on WhatsApp",
      href: `https://wa.me/?text=${enc(`${shareText} ${productUrl}`)}`,
      icon: MessageCircle,
    },
    {
      label: "Share via email",
      href: `mailto:?subject=${enc(shareText)}&body=${enc(productUrl)}`,
      icon: Mail,
    },
  ];

  return (
    <div className="lg:sticky lg:top-24 lg:self-start">
      {product.category?.name && (
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          {product.category.name}
        </p>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          {product.name}
        </h1>
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1",
            soldOut
              ? "bg-destructive/10 text-destructive ring-destructive/20"
              : "bg-success/10 text-success ring-success/30"
          )}
        >
          {soldOut ? "Out of stock" : "In stock"}
        </span>
      </div>

      {family.length > 0 && (
        <p className="mt-3 text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">
          {family.map((term, i) => (
            <Fragment key={term}>
              {i > 0 && <span className="mx-2 text-accent">•</span>}
              {term}
            </Fragment>
          ))}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {product.rating_count > 0 ? (
          <>
            <Rating value={product.rating_avg} showCount={false} />
            <span className="text-sm text-muted-foreground">
              {(product.rating_avg ?? 0).toFixed(1)} ({product.rating_count}{" "}
              {product.rating_count === 1 ? "review" : "reviews"})
            </span>
            {product.sold_count > 0 && (
              <span className="text-sm text-muted-foreground">
                · {product.sold_count} sold
              </span>
            )}
          </>
        ) : (
          <span className="text-sm text-muted-foreground">No reviews yet</span>
        )}
      </div>

      <Price
        className="mt-5 text-3xl"
        price={product.price}
        effectivePrice={product.effective_price}
        onSale={product.on_sale}
        discountPercent={product.discount_percent ?? undefined}
      />

      {product.description && (
        <p className="mt-4 line-clamp-2 max-w-prose leading-relaxed text-muted-foreground">
          {product.description}
        </p>
      )}

      <ProductPurchase product={product} />

      {/* Sentinel: the floating purchase bar appears once this scrolls away. */}
      <div id="purchase-anchor" aria-hidden className="h-px" />

      <TrustIndicators className="mt-6" />

      {/* Meta: SKU · share */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-sm">
        <span className="flex items-center gap-2">
          <span className="text-muted-foreground">SKU</span>
          <span className="font-medium tabular-nums">{sku}</span>
        </span>
        <span className="flex items-center gap-2">
          <span className="text-muted-foreground">Share</span>
          {shareLinks.map((s) => (
            <SocialIcon key={s.label} href={s.href} label={s.label} className="size-8">
              <s.icon className="size-4" />
            </SocialIcon>
          ))}
        </span>
      </div>
    </div>
  );
}
