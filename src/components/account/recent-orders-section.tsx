import Link from "next/link";
import { ArrowRight, ChevronRight, Package } from "lucide-react";

import { formatEGP } from "@/lib/utils";
import { pageRoutes } from "@/constants";
import type { Order } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { OrderStatusBadge } from "./order-status";

/**
 * Recent orders as a premium card with rows. Order items carry no image, so we
 * use a branded tile rather than fabricating a product thumbnail.
 */
export function RecentOrdersSection({
  orders,
  limit = 4,
}: {
  orders: Order[] | null;
  limit?: number;
}) {
  const recent = orders?.slice(0, limit) ?? [];

  return (
    <section className="rounded-3xl border border-border bg-card p-3 sm:p-4">
      <div className="flex items-center justify-between gap-4 px-3 pb-2 pt-3 sm:px-4">
        <h2 className="font-display text-xl font-semibold tracking-tight">
          Recent orders
        </h2>
        {orders && orders.length > 0 && (
          <Link
            href={pageRoutes.ORDERS}
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-primary"
          >
            View all orders
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>

      {orders === null ? (
        <div className="space-y-2 p-1">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-[72px] w-full rounded-2xl" />
          ))}
        </div>
      ) : recent.length === 0 ? (
        <div className="px-4 py-12 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-secondary text-muted-foreground">
            <Package className="size-5" />
          </span>
          <p className="mt-4 font-display text-lg">No orders yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Your fragrance journey starts with a first order.
          </p>
          <Link
            href={pageRoutes.SHOP}
            className="mt-5 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition hover:opacity-90"
          >
            Shop fragrances
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-border/70">
          {recent.map((order) => {
            const itemCount = order.items?.length ?? 0;
            return (
              <li key={order.id}>
                <Link
                  href={`${pageRoutes.ORDERS}/${order.id}`}
                  className="group flex items-center gap-3 rounded-2xl px-3 py-3.5 transition-colors hover:bg-secondary/30 sm:gap-4 sm:px-4"
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                    <Package className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      #{order.id.slice(-8)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {order.created_at
                        ? new Date(order.created_at).toLocaleDateString("en-GB", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : `${itemCount} ${itemCount === 1 ? "item" : "items"}`}
                    </p>
                  </div>
                  <OrderStatusBadge status={order.status} className="hidden sm:inline-flex" />
                  <span className="text-sm font-semibold tabular-nums">
                    {formatEGP(order.total_amount)}
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
