"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  LogIn,
  MapPin,
  Package,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers";
import { cancelOrder, getOrders, getAddresses } from "@/lib/api/account";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { AddressBook } from "./address-book";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiErrorMessage, formatDate, formatPrice } from "@/lib/helpers";
import { pageRoutes } from "@/constants";
import { cn } from "@/lib/utils";
import type { Address, Order, OrderStatus, PublicUser } from "@/lib/types";

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="mb-6 font-serif text-3xl font-semibold text-foreground">
      {children}
    </h1>
  );
}

/** Status-specific detail line for a recent order (a completion date or an ETA). */
function statusDetail(order: Order): string {
  switch (order.status) {
    case "DELIVERED":
      return `Delivered on ${formatDate(order.updated_at)}`;
    case "CANCELLED":
      return `Cancelled on ${formatDate(order.updated_at)}`;
    case "REFUNDED":
      return `Refunded on ${formatDate(order.updated_at)}`;
    default: {
      // No ETA field yet — estimate ~4 days after the order was placed.
      const eta = new Date(new Date(order.created_at).getTime() + 4 * 86_400_000);
      return `Estimated: ${formatDate(eta)}`;
    }
  }
}

/** Auth gate shared by every account section. Renders children with the user once signed in. */
function AccountGate({ children }: { children: (user: PublicUser) => React.ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <Skeleton className="h-96 w-full rounded-2xl" />;
  if (!isAuthenticated || !user) {
    return (
      <EmptyState
        icon={LogIn}
        title="Sign in to your account"
        description="Access your orders, addresses, and saved fragrances."
        action={
          <Button asChild className="label-caps">
            <Link href={pageRoutes.LOGIN}>Sign in</Link>
          </Button>
        }
      />
    );
  }
  return <>{children(user)}</>;
}

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------

function StatCard({
  icon: Icon,
  value,
  label,
  description,
  action,
  href,
}: {
  icon: LucideIcon;
  value?: React.ReactNode;
  label: string;
  description?: string;
  action: string;
  href: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-secondary text-primary">
          <Icon className="size-5" />
        </span>
        <div className="min-w-0">
          {value !== undefined && (
            <p className="text-2xl font-semibold leading-tight text-foreground">{value}</p>
          )}
          <p className="font-medium text-foreground">{label}</p>
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
          )}
          <Link
            href={href}
            className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary-hover"
          >
            {action}
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function RecentOrderRow({ order }: { order: Order }) {
  const itemsCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <Link
      href={pageRoutes.ORDERS}
      className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-md bg-secondary text-muted-foreground">
        <Package className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-medium text-foreground">
          #{order.id.slice(-8).toUpperCase()}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatDate(order.created_at)} · {itemsCount} {itemsCount === 1 ? "item" : "items"}
        </p>
      </div>
      <div className="hidden text-center md:block">
        <StatusBadge status={order.status} />
        <p className="mt-1 text-xs text-muted-foreground">{statusDetail(order)}</p>
      </div>
      <p className="shrink-0 font-serif text-base font-semibold text-foreground">
        {formatPrice(order.total_amount, order.currency)}
      </p>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}

export function DashboardSection() {
  return <AccountGate>{(user) => <DashboardContent user={user} />}</AccountGate>;
}

function DashboardContent({ user }: { user: PublicUser }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderCount, setOrderCount] = useState(0);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.all([getOrders(), getAddresses()]).then(([ordersRes, addressRes]) => {
      if (!active) return;
      if (ordersRes.data) {
        setOrders(ordersRes.data.results);
        setOrderCount(ordersRes.data.count);
      }
      if (addressRes.data) setAddresses(addressRes.data);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-foreground md:text-4xl">
          Welcome back, {user.name.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Here&apos;s a snapshot of your account.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          icon={Package}
          value={loaded ? orderCount : "—"}
          label="Total Orders"
          action="View all orders"
          href={pageRoutes.ORDERS}
        />
        <StatCard
          icon={MapPin}
          value={loaded ? addresses.length : "—"}
          label="Saved Addresses"
          action="Manage addresses"
          href={pageRoutes.ADDRESSES}
        />
        <StatCard
          icon={ShoppingBag}
          label="Explore Collection"
          description="Continue shopping your favorite perfumes."
          action="Shop Now"
          href={pageRoutes.SHOP}
        />
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="font-serif text-xl font-semibold text-foreground">
            Recent Orders
          </h2>
          <Button asChild variant="outline" size="sm" className="label-caps">
            <Link href={pageRoutes.ORDERS}>
              View All Orders
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        {!loaded ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              // eslint-disable-next-line react/no-array-index-key -- static skeletons
              <Skeleton key={index} className="h-[68px] w-full rounded-xl" />
            ))}
          </div>
        ) : orders.length > 0 ? (
          <div className="space-y-3">
            {orders.slice(0, 5).map((order) => (
              <RecentOrderRow key={order.id} order={order} />
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
            No orders yet.
          </p>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

const ORDERS_PAGE_SIZE = 6;

type StatusFilter = OrderStatus | "ALL";

const ORDER_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "ALL", label: "All Orders" },
  { value: "PENDING", label: "Pending" },
  { value: "PROCESSING", label: "Processing" },
  { value: "SHIPPED", label: "Shipped" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "REFUNDED", label: "Refunded" },
];

const STATUS_STYLE: Record<OrderStatus, string> = {
  PENDING: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  PAID: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  PROCESSING: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  SHIPPED: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
  DELIVERED: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  CANCELLED: "bg-red-500/15 text-red-600 dark:text-red-400",
  REFUNDED: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
};

function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        STATUS_STYLE[status],
      )}
    >
      {status}
    </span>
  );
}

/** Load every order page so the status tabs, counts, and paging are accurate. */
async function loadAllOrders(): Promise<Order[]> {
  const all: Order[] = [];
  for (let page = 1; page <= 20; page++) {
    const res = await getOrders(page);
    const results = res.data?.results ?? [];
    all.push(...results);
    if (!res.data?.next || results.length === 0) break;
  }
  return all;
}

function OrderCard({
  order,
  onCancelled,
}: {
  order: Order;
  onCancelled: (order: Order) => void;
}) {
  const [open, setOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const cancellable = order.status === "PENDING";
  const itemsCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  const handleCancel = async () => {
    setCancelling(true);
    const res = await cancelOrder(order.id);
    setCancelling(false);
    if (res.data) {
      onCancelled(res.data);
      toast.success("Order cancelled.");
    } else {
      toast.error(apiErrorMessage(res.error, "Couldn't cancel the order."));
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-muted/30"
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-md bg-secondary text-muted-foreground">
          <Package className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium text-foreground">
              #{order.id.slice(-8).toUpperCase()}
            </p>
            <StatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {formatDate(order.created_at)} · {itemsCount}{" "}
            {itemsCount === 1 ? "item" : "items"}
          </p>
        </div>
        <p className="hidden text-xs text-muted-foreground md:block">
          {statusDetail(order)}
        </p>
        <p className="shrink-0 font-serif text-base font-semibold text-foreground">
          {formatPrice(order.total_amount, order.currency)}
        </p>
        <ChevronRight
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform",
            open && "rotate-90",
          )}
        />
      </button>

      {open && (
        <div className="space-y-3 border-t border-border px-4 pb-4 pt-3">
          <div className="space-y-2">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="text-foreground">
                  {item.name}
                  <span className="text-muted-foreground"> × {item.quantity}</span>
                </span>
                <span className="text-muted-foreground">
                  {formatPrice(item.unit_price * item.quantity, order.currency)}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between border-t border-border pt-2 text-sm font-semibold text-foreground">
              <span>Total</span>
              <span>{formatPrice(order.total_amount, order.currency)}</span>
            </div>
          </div>
          {cancellable && (
            <Button
              variant="outline"
              size="sm"
              disabled={cancelling}
              className="label-caps border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={handleCancel}
            >
              {cancelling ? "Cancelling…" : "Cancel Order"}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function orderPageList(current: number, total: number): (number | "ellipsis")[] {
  const wanted = new Set([1, total, current, current - 1, current + 1]);
  const shown = [...wanted].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result: (number | "ellipsis")[] = [];
  let previous = 0;
  for (const p of shown) {
    if (p - previous > 1) result.push("ellipsis");
    result.push(p);
    previous = p;
  }
  return result;
}

const pagerCell =
  "inline-flex size-9 items-center justify-center rounded-md text-sm font-medium transition-colors";

function OrdersPager({
  page,
  totalPages,
  onPage,
}: {
  page: number;
  totalPages: number;
  onPage: (page: number) => void;
}) {
  return (
    <nav className="mt-8 flex items-center justify-center gap-2" aria-label="Pagination">
      <button
        type="button"
        onClick={() => onPage(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className={cn(pagerCell, "border border-border hover:bg-muted disabled:opacity-40")}
      >
        <ChevronLeft className="size-4" />
      </button>
      {orderPageList(page, totalPages).map((entry, index) =>
        entry === "ellipsis" ? (
          <span key={`e-${index}`} className={cn(pagerCell, "text-muted-foreground")}>
            …
          </span>
        ) : (
          <button
            key={entry}
            type="button"
            onClick={() => onPage(entry)}
            aria-current={entry === page ? "page" : undefined}
            className={cn(
              pagerCell,
              entry === page
                ? "bg-primary text-primary-foreground"
                : "border border-border hover:bg-muted",
            )}
          >
            {entry}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => onPage(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
        className={cn(pagerCell, "border border-border hover:bg-muted disabled:opacity-40")}
      >
        <ChevronRight className="size-4" />
      </button>
    </nav>
  );
}

export function OrdersSection() {
  return <AccountGate>{() => <OrdersContent />}</AccountGate>;
}

function OrdersHeader({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-foreground">My Orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track, view and manage all your orders in one place.
        </p>
      </div>
      {children}
    </div>
  );
}

function OrdersContent() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    void loadAllOrders().then((all) => {
      if (active) setOrders(all);
    });
    return () => {
      active = false;
    };
  }, []);

  if (orders === null) {
    return (
      <div>
        <OrdersHeader />
        <div className="mt-6 space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            // eslint-disable-next-line react/no-array-index-key -- static skeletons
            <Skeleton key={index} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div>
        <OrdersHeader />
        <EmptyState
          className="mt-10"
          icon={Package}
          title="No orders yet"
          description="When you place an order it will appear here."
          action={
            <Button asChild className="label-caps">
              <Link href={pageRoutes.SHOP}>Start shopping</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const counts = orders.reduce(
    (acc, order) => {
      acc[order.status] = (acc[order.status] ?? 0) + 1;
      return acc;
    },
    {} as Record<OrderStatus, number>,
  );

  const filtered = filter === "ALL" ? orders : orders.filter((o) => o.status === filter);
  const totalPages = Math.max(1, Math.ceil(filtered.length / ORDERS_PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const visible = filtered.slice(
    (current - 1) * ORDERS_PAGE_SIZE,
    current * ORDERS_PAGE_SIZE,
  );

  const changeFilter = (next: StatusFilter) => {
    setFilter(next);
    setPage(1);
  };

  const handleCancelled = (updated: Order) => {
    setOrders((prev) =>
      prev ? prev.map((o) => (o.id === updated.id ? updated : o)) : prev,
    );
  };

  return (
    <div>
      <OrdersHeader>
        <div className="w-full sm:w-44">
          <Select value={filter} onValueChange={(v) => changeFilter(v as StatusFilter)}>
            <SelectTrigger className="h-9 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {ORDER_FILTERS.map((f) => (
                <SelectItem key={f.value} value={f.value}>
                  {f.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </OrdersHeader>

      <div className="no-scrollbar mt-6 flex gap-1 overflow-x-auto border-b border-border">
        {ORDER_FILTERS.map((f) => {
          const count = f.value === "ALL" ? orders.length : (counts[f.value] ?? 0);
          const active = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              onClick={() => changeFilter(f.value)}
              className={cn(
                "-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {f.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="mt-6 space-y-3">
        {visible.length > 0 ? (
          visible.map((order) => (
            <OrderCard key={order.id} order={order} onCancelled={handleCancelled} />
          ))
        ) : (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No orders in this category.
          </p>
        )}
      </div>

      {totalPages > 1 && (
        <OrdersPager page={current} totalPages={totalPages} onPage={setPage} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Addresses
// ---------------------------------------------------------------------------

export function AddressesSection() {
  return <AccountGate>{() => <AddressBook />}</AccountGate>;
}

// ---------------------------------------------------------------------------
// Account Settings
// ---------------------------------------------------------------------------

export function SettingsSection() {
  return (
    <AccountGate>
      {(user) => (
        <div>
          <SectionHeading>Account Settings</SectionHeading>
          <dl className="max-w-md space-y-4 rounded-2xl border border-border bg-card p-6">
            <div className="flex justify-between">
              <dt className="text-sm text-muted-foreground">Name</dt>
              <dd className="text-sm font-medium text-foreground">{user.name}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-sm text-muted-foreground">Email</dt>
              <dd className="text-sm font-medium text-foreground">{user.email}</dd>
            </div>
            {user.phone && (
              <div className="flex justify-between">
                <dt className="text-sm text-muted-foreground">Phone</dt>
                <dd className="text-sm font-medium text-foreground">{user.phone}</dd>
              </div>
            )}
          </dl>
        </div>
      )}
    </AccountGate>
  );
}
