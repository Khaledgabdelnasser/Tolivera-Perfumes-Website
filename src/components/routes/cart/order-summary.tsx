"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Lock,
  RefreshCw,
  ShieldCheck,
  Tag,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/helpers";
import { cn } from "@/lib/utils";
import {
  DEMO_PROMOS,
  FREE_SHIPPING_THRESHOLD,
  pageRoutes,
} from "@/constants";
import type { Cart } from "@/lib/types";

const TRUST: { icon: LucideIcon; title: string; description: string }[] = [
  { icon: Truck, title: "Free Delivery", description: "On orders over AED 250" },
  { icon: ShieldCheck, title: "Secure Payment", description: "100% secure checkout" },
  { icon: RefreshCw, title: "Easy Returns", description: "Hassle free returns" },
];

function Row({
  label,
  value,
  strong,
  accent,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  strong?: boolean;
  accent?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span
        className={cn(
          "text-sm",
          strong ? "text-base font-semibold text-foreground" : "text-muted-foreground",
        )}
      >
        {label}
      </span>
      <span
        className={cn(
          strong ? "text-lg font-semibold text-foreground" : "text-sm font-medium text-foreground",
          accent && "text-success",
        )}
      >
        {value}
      </span>
    </div>
  );
}

/** Promo code — client-side preview against DEMO_PROMOS until the coupon API is wired. */
function PromoCode({
  subtotal,
  applied,
  onApply,
  onRemove,
}: {
  subtotal: number;
  applied: { code: string; pct: number } | null;
  onApply: (value: { code: string; pct: number }) => void;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(true);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const apply = () => {
    const key = code.trim().toUpperCase();
    const pct = DEMO_PROMOS[key];
    if (!pct) {
      setError("That code isn’t valid.");
      return;
    }
    setError(null);
    setCode("");
    onApply({ code: key, pct });
  };

  const saved = applied ? Math.round((subtotal * applied.pct) / 100) : 0;

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-foreground"
      >
        Apply Promo Code
        <ChevronDown
          className={cn(
            "size-4 text-muted-foreground transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div className="mt-3">
          {applied ? (
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 rounded-md border border-border bg-muted/50 px-3 py-2">
                <Tag className="size-4 text-primary" />
                <span className="flex-1 text-sm font-medium text-foreground">
                  {applied.code}
                </span>
                <button
                  type="button"
                  onClick={onRemove}
                  className="text-xs font-semibold uppercase tracking-wide text-muted-foreground transition-colors hover:text-destructive"
                >
                  Remove
                </button>
              </div>
              <p className="text-sm font-medium text-success">
                You saved {formatPrice(saved)}
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={code}
                    onChange={(event) => setCode(event.target.value)}
                    onKeyDown={(event) => event.key === "Enter" && apply()}
                    placeholder="Promo code"
                    className="pl-9 uppercase placeholder:normal-case"
                    aria-label="Promo code"
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={apply}
                  disabled={!code.trim()}
                  className="label-caps"
                >
                  Apply
                </Button>
              </div>
              {error && <p className="mt-1.5 text-sm text-destructive">{error}</p>}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function OrderSummary({ cart }: { cart: Cart | null }) {
  const [applied, setApplied] = useState<{ code: string; pct: number } | null>(null);

  const currency = cart?.items[0]?.product.currency ?? "AED";
  const itemsCount = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
  const subtotal = cart?.items_total ?? 0;

  const freeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const shipping = freeShipping ? 0 : (cart?.shipping_fee ?? 0);
  const promoDiscount = applied ? Math.round((subtotal * applied.pct) / 100) : 0;
  const youSave = (cart?.discount_total ?? 0) + promoDiscount;
  const total = Math.max(0, subtotal - youSave + shipping);

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-foreground">
        Order Summary
      </h2>

      <div className="mt-5 space-y-3">
        <Row
          label={`Subtotal (${itemsCount} ${itemsCount === 1 ? "item" : "items"})`}
          value={formatPrice(subtotal, currency)}
        />
        <div>
          <Row
            label="Shipping"
            value={freeShipping || shipping === 0 ? "Free" : formatPrice(shipping, currency)}
            accent={freeShipping || shipping === 0}
          />
          {freeShipping && (
            <p className="mt-1 text-xs text-muted-foreground">
              Free shipping applied on orders over {formatPrice(FREE_SHIPPING_THRESHOLD, currency)}
            </p>
          )}
        </div>
        <Row label="Tax" value={formatPrice(0, currency)} />
      </div>

      <Separator className="my-5" />

      <div className="space-y-1">
        <Row label="Total" value={formatPrice(total, currency)} strong />
        <Row
          label="You save"
          value={formatPrice(youSave, currency)}
          accent={youSave > 0}
        />
      </div>

      <Separator className="my-5" />

      <PromoCode
        subtotal={subtotal}
        applied={applied}
        onApply={setApplied}
        onRemove={() => setApplied(null)}
      />

      <Separator className="my-5" />

      <ul className="space-y-3">
        {TRUST.map((item) => (
          <li key={item.title} className="flex items-center gap-3">
            <item.icon className="size-5 shrink-0 text-primary" />
            <span>
              <span className="block text-sm font-medium text-foreground">
                {item.title}
              </span>
              <span className="block text-xs text-muted-foreground">
                {item.description}
              </span>
            </span>
          </li>
        ))}
      </ul>

      <Button asChild size="lg" className="label-caps mt-5 w-full">
        <Link href={pageRoutes.CHECKOUT}>
          <Lock className="size-4" />
          Checkout Securely
        </Link>
      </Button>

      <div className="my-3 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>

      <Button asChild variant="outline" size="lg" className="label-caps w-full">
        <Link href={pageRoutes.CHECKOUT}>Buy Now</Link>
      </Button>
    </div>
  );
}
