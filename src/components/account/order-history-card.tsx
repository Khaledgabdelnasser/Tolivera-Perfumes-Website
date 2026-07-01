import { useState } from "react";
import { ChevronDown, Package } from "lucide-react";

import { cn, formatEGP } from "@/lib/utils";
import type { Order } from "@/lib/types";
import { OrderStatusBadge } from "./order-status";
import { OrderTimeline } from "./order-timeline";
import { useReorder } from "./use-reorder";

/**
 * Premium order card. Collapsed: branded tile, order number, real product
 * name(s), date, total, status, and actions. Expands inline (View details) to
 * an accordion with items, delivery, payment, totals and the progress timeline.
 *
 * Order items carry no image, so the tile is a brand placeholder — but the
 * product names are real (`items[].name`), which is what makes history
 * recognizable.
 */
export function OrderHistoryCard({ order }: { order: Order }) {
  const [open, setOpen] = useState(false);
  const reorder = useReorder();

  const items = order.items ?? [];
  const itemCount = items.length;
  const names = items.map((i) => i.name).filter(Boolean);
  const nameLine =
    names.length === 0
      ? null
      : names.slice(0, 2).join(", ") +
        (names.length > 2 ? ` +${names.length - 2} more` : "");

  const date = order.created_at
    ? new Date(order.created_at).toLocaleDateString("en-GB", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

  const buyAgain = () =>
    reorder(items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })));

  return (
    <article className="overflow-hidden rounded-3xl border border-border bg-card transition-shadow duration-300 hover:shadow-md">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
        {/* Brand tile */}
        <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
          <Package className="size-6" />
        </span>

        {/* Identity */}
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Order
          </p>
          <p className="font-display text-lg font-medium leading-tight">
            #{order.id.slice(-8)}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {date ? `${date} · ` : ""}
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </p>
          {nameLine && (
            <p className="mt-1 truncate text-sm text-foreground/80">{nameLine}</p>
          )}
        </div>

        {/* Total */}
        <div className="shrink-0 sm:text-right">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Total
          </p>
          <p className="font-display text-lg font-semibold tabular-nums">
            {formatEGP(order.total_amount)}
          </p>
        </div>

        {/* Status */}
        <div className="shrink-0 sm:text-right">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Status
          </p>
          <OrderStatusBadge status={order.status} className="mt-1" />
        </div>

        {/* Actions */}
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="inline-flex h-11 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-sm font-medium transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Details
            <ChevronDown
              className={cn("size-4 transition-transform", open && "rotate-180")}
            />
          </button>
          <button
            type="button"
            onClick={buyAgain}
            className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Buy again
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-secondary/20 p-5 duration-300 animate-in fade-in slide-in-from-top-1 sm:p-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Items */}
            <div>
              <h4 className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Items
              </h4>
              <ul className="mt-3 space-y-2.5">
                {items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3 text-sm">
                    <span className="min-w-0">
                      <span className="line-clamp-1 font-medium">{item.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatEGP(item.unit_price)} × {item.quantity}
                      </span>
                    </span>
                    <span className="shrink-0 font-medium tabular-nums">
                      {formatEGP(item.unit_price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Delivery + payment + totals */}
            <div className="text-sm">
              <h4 className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Delivery
              </h4>
              <p className="mt-3 font-medium">{order.shipping_name}</p>
              <p className="mt-0.5 text-muted-foreground">
                {[
                  order.shipping_street,
                  order.shipping_city,
                  order.shipping_state,
                  order.shipping_postal_code,
                  order.shipping_country,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              <p className="mt-0.5 text-muted-foreground">{order.shipping_phone}</p>

              <dl className="mt-4 space-y-1.5 border-t border-border/70 pt-4">
                <SummaryRow label="Subtotal" value={formatEGP(order.items_total)} />
                {order.discount_total > 0 && (
                  <SummaryRow
                    label="Discount"
                    value={`− ${formatEGP(order.discount_total)}`}
                  />
                )}
                <SummaryRow label="Shipping" value={formatEGP(order.shipping_fee)} />
                <SummaryRow
                  label="Payment"
                  value={order.payment_method === "CASH" ? "Cash on delivery" : "Card"}
                />
                <div className="flex items-center justify-between border-t border-border/70 pt-2 text-base">
                  <span className="font-medium">Total</span>
                  <span className="font-display font-semibold">
                    {formatEGP(order.total_amount)}
                  </span>
                </div>
              </dl>
            </div>

            {/* Timeline */}
            <div>
              <h4 className="mb-3 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Progress
              </h4>
              <OrderTimeline status={order.status} createdAt={order.created_at} />
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
