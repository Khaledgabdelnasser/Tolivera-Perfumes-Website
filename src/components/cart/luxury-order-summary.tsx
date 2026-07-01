import Link from "next/link";
import { Lock, RotateCcw, ShieldCheck, Truck, Wallet } from "lucide-react";

import { cn, formatEGP } from "@/lib/utils";
import { pageRoutes } from "@/constants";

/**
 * Luxury order summary card (full cart page). Totals with a visually dominant
 * Total, an estimated-delivery line, trust indicators between the total and the
 * checkout CTA, and a 56px "Proceed Securely" button.
 */
export function LuxuryOrderSummary({
  count,
  itemsTotal,
  discountTotal,
  shippingFee,
  total,
  className,
}: {
  count: number;
  itemsTotal: number;
  discountTotal: number;
  /** null when unknown (guest carts — computed at checkout). */
  shippingFee: number | null;
  total: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-3xl bg-card p-6 shadow-sm ring-1 ring-border/60 sm:p-7",
        className
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-xl font-semibold tracking-tight">
          Order summary
        </h2>
        <span className="text-xs text-muted-foreground">
          {count} {count === 1 ? "item" : "items"} selected
        </span>
      </div>

      <dl className="mt-5 space-y-3 text-sm">
        <Row label="Subtotal" value={formatEGP(itemsTotal)} />
        {discountTotal > 0 && (
          <Row label="Discount" value={`− ${formatEGP(discountTotal)}`} />
        )}
        <Row
          label="Shipping"
          muted
          value={
            shippingFee == null
              ? "Calculated at checkout"
              : shippingFee === 0
                ? "Free"
                : formatEGP(shippingFee)
          }
        />
      </dl>

      {/* Estimated delivery */}
      <div className="mt-4 flex items-center gap-2.5 rounded-2xl bg-secondary/50 px-4 py-3 text-sm">
        <Truck className="size-4 shrink-0 text-primary" />
        <span className="text-muted-foreground">Estimated delivery</span>
        <span className="ml-auto font-medium text-foreground">
          2–4 business days
        </span>
      </div>

      {/* Dominant total */}
      <div className="mt-5 flex items-end justify-between border-t border-border pt-5">
        <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
          Total
        </span>
        <span className="font-display text-3xl font-semibold tracking-tight">
          {formatEGP(total)}
        </span>
      </div>

      {/* Trust indicators (between total and checkout) */}
      <BenefitsRow className="mt-5" />

      <Link
        href={pageRoutes.CHECKOUT}
        className="mt-5 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-primary-foreground transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <Lock className="size-4" />
        Proceed securely
      </Link>
    </div>
  );
}

function Row({
  label,
  value,
  muted,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={muted ? "text-muted-foreground" : "font-medium text-foreground"}>
        {value}
      </dd>
    </div>
  );
}

/** Three-column trust strip (secure payment · cash on delivery · easy returns). */
export function BenefitsRow({ className }: { className?: string }) {
  const items = [
    { icon: ShieldCheck, label: "Secure payment" },
    { icon: Wallet, label: "Cash on delivery" },
    { icon: RotateCcw, label: "Easy returns" },
  ];
  return (
    <ul className={cn("grid grid-cols-3 gap-2", className)}>
      {items.map(({ icon: Icon, label }) => (
        <li
          key={label}
          className="flex flex-col items-center gap-1.5 rounded-xl px-1 py-2 text-center"
        >
          <Icon className="size-4 text-accent" />
          <span className="text-[11px] font-medium leading-tight text-muted-foreground">
            {label}
          </span>
        </li>
      ))}
    </ul>
  );
}
