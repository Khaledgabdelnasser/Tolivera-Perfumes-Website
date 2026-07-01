"use client";

import { type ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  type LucideIcon,
  ArrowLeft,
  Calendar,
  Check,
  ChevronRight,
  CreditCard,
  Hash,
  LifeBuoy,
  MapPin,
  Package,
  RotateCcw,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";

import { cn, formatEGP } from "@/lib/utils";
import { pageRoutes } from "@/constants";
import type { Order, OrderItem, OrderStatus, Product } from "@/lib/types";
import { clientFetch } from "@/lib/actions/clientFetch";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Reveal } from "@/components/shared/reveal";
import { OrderStatusPill } from "./order-status";
import { OrderInvoiceButton } from "./order-invoice";
import { useReorder } from "./use-reorder";

/**
 * Order details — a premium order-tracking + purchase-history experience:
 * a hero card (number, date, status, actions), a progress timeline, visual
 * product cards, order-information and delivery cards, and a sticky summary
 * rail. Product cards are enriched with real imagery by looking each line item
 * up in the public catalog (`/products/:id`); anything missing degrades to an
 * elegant monogram. All data + API usage is unchanged from the previous list.
 */
export function OrderDetail({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [notFound, setNotFound] = useState(false);
  // product_id → catalog product (null = looked up but unavailable/removed).
  const [products, setProducts] = useState<Record<string, Product | null>>({});
  const reorder = useReorder();

  useEffect(() => {
    let active = true;
    (async () => {
      const res = await clientFetch<Order>({
        endpoint: `/orders/${orderId}`,
        method: "GET",
        includeAuth: true,
        skipCache: true,
      });
      if (!active) return;
      if (res.data) setOrder(res.data);
      else setNotFound(true);
    })();
    return () => {
      active = false;
    };
  }, [orderId]);

  // Enrich line items with catalog imagery/links (best-effort, parallel).
  useEffect(() => {
    const items = order?.items;
    if (!items?.length) return;
    let active = true;
    const ids = Array.from(new Set(items.map((i) => i.product_id)));
    (async () => {
      const entries = await Promise.all(
        ids.map(async (id) => {
          const res = await clientFetch<Product>({
            endpoint: `/products/${id}`,
            method: "GET",
          });
          return [id, res.data ?? null] as const;
        })
      );
      if (active) setProducts(Object.fromEntries(entries));
    })();
    return () => {
      active = false;
    };
  }, [order]);

  if (notFound) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
        <p className="font-display text-xl">Order not found</p>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
          We couldn&apos;t find this order — it may have been removed.
        </p>
        <Button asChild variant="outline" className="mt-6 rounded-full">
          <Link href={pageRoutes.ORDERS}>
            <ArrowLeft className="size-4" /> Back to orders
          </Link>
        </Button>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-44 w-full rounded-3xl" />
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="space-y-4">
            <Skeleton className="h-28 w-full rounded-3xl" />
            <Skeleton className="h-28 w-full rounded-3xl" />
            <Skeleton className="h-40 w-full rounded-3xl" />
          </div>
          <Skeleton className="h-72 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  const items = order.items ?? [];
  const hasItems = items.length > 0;
  const placedDate = formatDate(order.created_at);
  const buyAll = () =>
    reorder(items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })));

  return (
    <div className="pb-24 lg:pb-0">
      <Reveal>
        <Link
          href={pageRoutes.ORDERS}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Back to orders
        </Link>
      </Reveal>

      {/* Hero */}
      <Reveal delay={60}>
        <section className="mt-4 overflow-hidden rounded-3xl bg-gradient-to-br from-[var(--sand-200)] to-[var(--sand-50)] p-6 ring-1 ring-border/60 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                <span className="size-1.5 rounded-full bg-accent" /> Order details
              </p>
              <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                Order #{order.id.slice(-8)}
              </h1>
              {placedDate && (
                <p className="mt-1 text-sm text-muted-foreground">Placed {placedDate}</p>
              )}
            </div>
            <OrderStatusPill status={order.status} className="text-sm" />
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {hasItems && (
              <Button className="rounded-full" onClick={buyAll}>
                <RotateCcw className="size-4" /> Buy again
              </Button>
            )}
            <OrderInvoiceButton order={order} />
          </div>

          <div className="mt-8 border-t border-border/70 pt-6">
            <OrderTimeline status={order.status} />
          </div>
        </section>
      </Reveal>

      {/* Body */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          <Reveal delay={80}>
            <section>
              <div className="flex items-center gap-2">
                <Package className="size-5 text-primary" />
                <h2 className="font-display text-xl font-semibold">
                  Items{hasItems ? ` (${items.length})` : ""}
                </h2>
              </div>
              {hasItems ? (
                <div className="mt-4 space-y-3">
                  {items.map((item) => (
                    <ProductLineCard
                      key={item.id}
                      item={item}
                      product={products[item.product_id]}
                      onBuyAgain={() =>
                        reorder([
                          { product_id: item.product_id, quantity: item.quantity },
                        ])
                      }
                    />
                  ))}
                </div>
              ) : (
                <EmptyCard
                  icon={Package}
                  text="No items are recorded on this order."
                />
              )}
            </section>
          </Reveal>

          <Reveal delay={100}>
            <OrderInformationCard order={order} />
          </Reveal>

          <Reveal delay={120}>
            <DeliveryAddressCard order={order} />
          </Reveal>
        </div>

        {/* Sticky summary rail */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <Reveal delay={140}>
            <OrderSummaryCard order={order} />
          </Reveal>
          <Reveal delay={160}>
            <PaymentCard order={order} />
          </Reveal>
          <Reveal delay={180}>
            <HelpCard />
          </Reveal>
        </aside>
      </div>

      {/* Mobile sticky summary CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur lg:hidden">
        <div className="container flex items-center justify-between gap-3 py-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              Total
            </p>
            <p className="font-display text-lg leading-none">
              {formatEGP(order.total_amount)}
            </p>
          </div>
          {hasItems && (
            <Button className="rounded-full" onClick={buyAll}>
              <RotateCcw className="size-4" /> Buy again
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- Timeline -------------------------------- */

const STEPS = ["Placed", "Confirmed", "Shipped", "Delivered"] as const;

function stepIndexFor(status: OrderStatus): number {
  switch (status) {
    case "DELIVERED":
      return 3;
    case "SHIPPED":
      return 2;
    case "PAID":
      return 1;
    default:
      return 0; // PENDING
  }
}

function OrderTimeline({ status }: { status: OrderStatus }) {
  if (status === "CANCELLED") {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-secondary px-4 py-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted-foreground/15 text-muted-foreground">
          <X className="size-4" />
        </span>
        <div>
          <p className="text-sm font-medium">Order cancelled</p>
          <p className="text-xs text-muted-foreground">
            This order was cancelled and won&apos;t be delivered.
          </p>
        </div>
      </div>
    );
  }

  const current = stepIndexFor(status);

  return (
    <ol aria-label="Order progress" className="flex items-start">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li
            key={label}
            className={cn("flex items-start", i < STEPS.length - 1 && "flex-1")}
          >
            <div className="flex flex-col items-center gap-2">
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-full transition-colors",
                  done && "bg-primary text-primary-foreground",
                  active &&
                    "bg-primary text-primary-foreground ring-4 ring-[var(--champagne)]/30",
                  !done && !active && "border-2 border-border bg-card"
                )}
              >
                {done ? (
                  <Check className="size-3.5" />
                ) : (
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      active ? "bg-primary-foreground" : "bg-muted-foreground/50"
                    )}
                  />
                )}
              </span>
              <span
                className={cn(
                  "max-w-16 text-center text-[11px] font-medium leading-tight sm:text-xs",
                  done || active ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {label}
                <span className="sr-only">
                  {" "}
                  — {done ? "completed" : active ? "in progress" : "upcoming"}
                </span>
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  "mt-3.5 h-0.5 flex-1 rounded-full",
                  i < current ? "bg-primary" : "bg-border"
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* ------------------------------- Product card ------------------------------ */

function ProductLineCard({
  item,
  product,
  onBuyAgain,
}: {
  item: OrderItem;
  product: Product | null | undefined;
  onBuyAgain: () => void;
}) {
  const image = product?.images?.[0];
  const collection = product?.category?.name;
  const slug = product?.slug;
  const lineTotal = item.unit_price * item.quantity;

  return (
    <div className="group flex gap-4 rounded-3xl bg-card p-3 shadow-sm ring-1 ring-border/60 transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md sm:p-4">
      <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-secondary sm:size-24">
        {image ? (
          <Image
            src={image}
            alt={item.name}
            fill
            loading="lazy"
            sizes="96px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="font-display text-2xl text-muted-foreground/60">
              {item.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {collection && (
              <p className="truncate text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                {collection}
              </p>
            )}
            <h3 className="truncate font-display text-base font-semibold leading-tight sm:text-lg">
              {item.name}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {formatEGP(item.unit_price)}{" "}
              <span className="text-muted-foreground/60">×</span> {item.quantity}
            </p>
          </div>
          <p className="shrink-0 font-display text-base font-semibold sm:text-lg">
            {formatEGP(lineTotal)}
          </p>
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
          <Button
            size="sm"
            variant="secondary"
            className="rounded-full"
            onClick={onBuyAgain}
          >
            <RotateCcw className="size-3.5" /> Buy again
          </Button>
          {slug && (
            <Button size="sm" variant="ghost" asChild className="rounded-full">
              <Link href={`/product/${slug}`}>View product</Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- Info cards -------------------------------- */

function OrderInformationCard({ order }: { order: Order }) {
  const date = formatDate(order.created_at);
  return (
    <section className="rounded-3xl bg-card p-6 shadow-sm ring-1 ring-border/60">
      <h2 className="font-display text-lg font-semibold">Order information</h2>
      <dl className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2">
        <InfoRow icon={Hash} label="Order number" value={`#${order.id.slice(-8)}`} />
        {date && <InfoRow icon={Calendar} label="Date" value={date} />}
        <InfoRow
          icon={order.payment_method === "CASH" ? Wallet : CreditCard}
          label="Payment method"
          value={paymentMethodLabel(order)}
        />
        <InfoRow
          icon={ShieldCheck}
          label="Payment status"
          value={paymentStatusLabel(order)}
        />
        <InfoRow
          icon={Package}
          label="Order status"
          valueNode={<OrderStatusPill status={order.status} />}
        />
      </dl>
    </section>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
  valueNode,
}: {
  icon: LucideIcon;
  label: string;
  value?: string;
  valueNode?: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <dt className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          {label}
        </dt>
        <dd className="mt-1 text-sm font-medium">{valueNode ?? value}</dd>
      </div>
    </div>
  );
}

function DeliveryAddressCard({ order }: { order: Order }) {
  const hasAddress = Boolean(order.shipping_name || order.shipping_street);
  const line = [
    order.shipping_street,
    order.shipping_city,
    order.shipping_state,
    order.shipping_postal_code,
    order.shipping_country,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <section className="rounded-3xl bg-card p-6 shadow-sm ring-1 ring-border/60">
      <div className="flex items-center gap-2">
        <MapPin className="size-5 text-primary" />
        <h2 className="font-display text-lg font-semibold">Delivery address</h2>
      </div>
      {hasAddress ? (
        <div className="mt-4 text-sm">
          {order.shipping_name && (
            <p className="font-medium">{order.shipping_name}</p>
          )}
          {order.shipping_phone && (
            <p className="mt-0.5 text-muted-foreground">{order.shipping_phone}</p>
          )}
          {line && <p className="mt-1 text-muted-foreground">{line}</p>}
        </div>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">
          No delivery address recorded for this order.
        </p>
      )}
    </section>
  );
}

/* ----------------------------- Summary sidebar ----------------------------- */

function OrderSummaryCard({ order }: { order: Order }) {
  return (
    <section className="rounded-3xl bg-card p-6 shadow-sm ring-1 ring-border/60">
      <h2 className="font-display text-lg font-semibold">Order summary</h2>
      <dl className="mt-4 space-y-2.5 text-sm">
        <SummaryRow label="Subtotal" value={formatEGP(order.items_total)} />
        {order.discount_total > 0 && (
          <SummaryRow
            label="Discount"
            value={`− ${formatEGP(order.discount_total)}`}
            accent
          />
        )}
        <SummaryRow
          label="Shipping"
          value={order.shipping_fee > 0 ? formatEGP(order.shipping_fee) : "Free"}
          muted={order.shipping_fee === 0}
        />
      </dl>
      <div className="mt-4 flex items-end justify-between border-t border-border pt-4">
        <span className="text-sm font-medium">Total</span>
        <span className="font-display text-2xl font-semibold tracking-tight">
          {formatEGP(order.total_amount)}
        </span>
      </div>
    </section>
  );
}

function SummaryRow({
  label,
  value,
  muted,
  accent,
}: {
  label: string;
  value: string;
  muted?: boolean;
  accent?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          accent && "text-[var(--brass-600)]",
          muted && "text-muted-foreground"
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function PaymentCard({ order }: { order: Order }) {
  const isCash = order.payment_method === "CASH";
  return (
    <section className="rounded-3xl bg-card p-6 shadow-sm ring-1 ring-border/60">
      <h2 className="font-display text-lg font-semibold">Payment</h2>
      <div className="mt-4 flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
          {isCash ? <Wallet className="size-4" /> : <CreditCard className="size-4" />}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium">{paymentMethodLabel(order)}</p>
          <p className="text-xs text-muted-foreground">{paymentStatusLabel(order)}</p>
        </div>
      </div>
    </section>
  );
}

function HelpCard() {
  return (
    <section className="rounded-3xl bg-card p-6 shadow-sm ring-1 ring-border/60">
      <h2 className="font-display text-lg font-semibold">Need help?</h2>
      <div className="mt-3 space-y-1">
        <HelpLink icon={LifeBuoy} href={pageRoutes.CONTACT_US} label="Contact support" />
        <HelpLink
          icon={RotateCcw}
          href={pageRoutes.SHIPPING_RETURNS}
          label="Return policy"
        />
      </div>
    </section>
  );
}

function HelpLink({
  icon: Icon,
  href,
  label,
}: {
  icon: LucideIcon;
  href: string;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary transition-colors group-hover:bg-card">
        <Icon className="size-4" />
      </span>
      <span className="text-sm font-medium">{label}</span>
      <ChevronRight className="ml-auto size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

/* -------------------------------- Utilities -------------------------------- */

function EmptyCard({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <div className="mt-4 flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-card/50 px-6 py-12 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-muted-foreground">
        <Icon className="size-5" />
      </span>
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

function paymentMethodLabel(order: Order): string {
  return order.payment_method === "CASH" ? "Cash on delivery" : "Card";
}

function paymentStatusLabel(order: Order): string {
  if (order.status === "CANCELLED") return "Cancelled";
  if (order.payment_method === "CASH") {
    return order.status === "DELIVERED" ? "Paid on delivery" : "Pay on delivery";
  }
  return order.status === "PENDING" ? "Awaiting payment" : "Paid";
}

function formatDate(iso?: string): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
