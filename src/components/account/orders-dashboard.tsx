"use client";

import { useEffect, useMemo, useState } from "react";
import { RotateCcw, ShieldCheck, Truck, Wallet } from "lucide-react";

import type { Order, Product } from "@/lib/types";
import { clientFetch } from "@/lib/actions/clientFetch";
import { pickList } from "@/lib/api/list";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { Skeleton } from "@/components/ui/skeleton";
import { Reveal } from "@/components/shared/reveal";
import { LuxuryProductCard } from "@/components/commerce/luxury-product-card";
import { OrdersHero } from "./orders-hero";
import { OrdersStats } from "./orders-stats";
import {
  OrdersFilterBar,
  type OrderFilter,
  type OrderSort,
} from "./orders-filter-bar";
import { OrderHistoryCard } from "./order-history-card";
import { ReorderSection } from "./reorder-section";
import { EmptyOrdersState } from "./empty-orders-state";

function orderTime(o: Order): number {
  return o.created_at ? new Date(o.created_at).getTime() : 0;
}

export function OrdersDashboard({ recommended }: { recommended: Product[] }) {
  const { count: wishlistCount, status: wishlistStatus } = useWishlist();
  const [orders, setOrders] = useState<Order[] | null>(null);

  const [status, setStatus] = useState<OrderFilter>("ALL");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<OrderSort>("newest");

  useEffect(() => {
    let active = true;
    (async () => {
      const res = await clientFetch<unknown>({
        endpoint: "/orders",
        method: "GET",
        includeAuth: true,
        skipCache: true,
      });
      if (active) setOrders(pickList<Order>(res.data));
    })();
    return () => {
      active = false;
    };
  }, []);

  const wlCount = wishlistStatus === "ready" ? wishlistCount : null;
  const totalOrders = orders?.length ?? null;
  const lifetimeSpend = orders
    ? orders.reduce((sum, o) => sum + (o.total_amount ?? 0), 0)
    : null;
  const delivered = orders
    ? orders.filter((o) => o.status === "DELIVERED").length
    : null;
  const pending = orders
    ? orders.filter((o) => o.status === "PENDING").length
    : null;

  const filtered = useMemo(() => {
    if (!orders) return [];
    let list = orders;
    if (status !== "ALL") list = list.filter((o) => o.status === status);
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          (o.items ?? []).some((i) => i.name?.toLowerCase().includes(q))
      );
    }
    return [...list].sort((a, b) => {
      switch (sort) {
        case "oldest":
          return orderTime(a) - orderTime(b);
        case "highest":
          return b.total_amount - a.total_amount;
        case "lowest":
          return a.total_amount - b.total_amount;
        default:
          return orderTime(b) - orderTime(a);
      }
    });
  }, [orders, status, query, sort]);

  const hasOrders = orders !== null && orders.length > 0;

  return (
    <div className="space-y-10 sm:space-y-12">
      <OrdersHero
        ordersCount={totalOrders}
        wishlistCount={wlCount}
        lifetimeSpend={lifetimeSpend}
      />

      {orders !== null && orders.length === 0 ? (
        <EmptyOrdersState />
      ) : (
        <>
          <Reveal>
            <OrdersStats
              totalOrders={totalOrders}
              lifetimeSpend={lifetimeSpend}
              delivered={delivered}
              pending={pending}
            />
          </Reveal>

          <div className="space-y-5">
            <OrdersFilterBar
              status={status}
              onStatus={setStatus}
              query={query}
              onQuery={setQuery}
              sort={sort}
              onSort={setSort}
            />

            {orders === null ? (
              <ul className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <li key={i}>
                    <Skeleton className="h-28 w-full rounded-3xl" />
                  </li>
                ))}
              </ul>
            ) : filtered.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border px-6 py-14 text-center">
                <p className="font-display text-lg">No matching orders</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try a different status or clear your search.
                </p>
              </div>
            ) : (
              <ul className="space-y-4">
                {filtered.map((order) => (
                  <li key={order.id}>
                    <OrderHistoryCard order={order} />
                  </li>
                ))}
              </ul>
            )}
          </div>

          {hasOrders && (
            <Reveal>
              <ReorderSection orders={orders} />
            </Reveal>
          )}
        </>
      )}

      {recommended.length > 0 && (
        <Reveal>
          <section>
            <div className="mb-4 flex items-baseline gap-3">
              <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
                Recommended for you
              </h2>
              <span className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                Most loved
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
              {recommended.slice(0, 4).map((product) => (
                <LuxuryProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        </Reveal>
      )}

      <OrdersTrust />
    </div>
  );
}

function OrdersTrust() {
  const items = [
    { icon: ShieldCheck, title: "Secure payments", desc: "100% safe & encrypted" },
    { icon: Wallet, title: "Cash on delivery", desc: "Pay when you receive" },
    { icon: Truck, title: "Fast delivery", desc: "Across all Egypt" },
    { icon: RotateCcw, title: "Easy returns", desc: "14-day, hassle-free" },
  ];
  return (
    <section className="grid grid-cols-2 gap-4 rounded-3xl border border-border bg-card p-6 lg:grid-cols-4">
      {items.map(({ icon: Icon, title, desc }) => (
        <div key={title} className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Icon className="size-5" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-foreground">{title}</p>
            <p className="text-xs text-muted-foreground">{desc}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
