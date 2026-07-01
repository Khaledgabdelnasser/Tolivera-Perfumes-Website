import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, X } from "lucide-react";

import { cn, formatEGP } from "@/lib/utils";
import type { CartLine } from "@/components/providers/cart-provider";

/**
 * Shared luxury cart line — used in both the drawer and the full cart page.
 *
 * Larger 96×120 (4:5) image with a subtle hover zoom, a generic eau-de-parfum
 * eyebrow (the cart line carries no scent/category data, so we don't fabricate
 * per-product notes), the serif name, unit price, a rounded-pill quantity
 * stepper, the line total, and a remove control.
 */
export function LuxuryCartItem({
  line,
  onUpdate,
  onRemove,
  onNavigate,
  className,
}: {
  line: CartLine;
  onUpdate: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
  onNavigate?: () => void;
  className?: string;
}) {
  const href = `/product/${line.slug}`;
  const max = line.stock ?? 99;

  return (
    <article className={cn("group flex gap-4 sm:gap-5", className)}>
      <Link
        href={href}
        onClick={onNavigate}
        className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-xl bg-secondary ring-1 ring-border/50 sm:w-28"
      >
        {line.image && (
          <Image
            src={line.image}
            alt={line.name}
            fill
            sizes="112px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Eau de parfum
            </p>
            <h3 className="mt-1 truncate font-display text-lg font-medium leading-snug tracking-tight">
              <Link href={href} onClick={onNavigate} className="hover:underline">
                {line.name}
              </Link>
            </h3>
            <div className="mt-1 text-sm">
              {line.on_sale && line.original_price ? (
                <span className="inline-flex items-baseline gap-2">
                  <span className="font-medium text-foreground">
                    {formatEGP(line.unit_price)}
                  </span>
                  <span className="text-xs text-muted-foreground line-through">
                    {formatEGP(line.original_price)}
                  </span>
                </span>
              ) : (
                <span className="font-medium text-foreground">
                  {formatEGP(line.unit_price)}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onRemove(line.product_id)}
            aria-label={`Remove ${line.name}`}
            className="-mr-1 -mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <PillStepper
            value={line.quantity}
            min={1}
            max={max}
            onChange={(q) => onUpdate(line.product_id, q)}
          />
          <span className="font-display text-lg font-semibold tabular-nums">
            {formatEGP(line.line_total)}
          </span>
        </div>
      </div>
    </article>
  );
}

/** Rounded-pill quantity stepper (44px touch targets). */
function PillStepper({
  value,
  min,
  max,
  onChange,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="inline-flex items-center rounded-full border border-border bg-card">
      <StepButton
        label="Decrease quantity"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <Minus className="size-4" />
      </StepButton>
      <span
        className="w-9 text-center text-sm font-medium tabular-nums"
        aria-live="polite"
      >
        {value}
      </span>
      <StepButton
        label="Increase quantity"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <Plus className="size-4" />
      </StepButton>
    </div>
  );
}

function StepButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex size-11 items-center justify-center rounded-full text-foreground transition-colors hover:text-primary disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {children}
    </button>
  );
}
