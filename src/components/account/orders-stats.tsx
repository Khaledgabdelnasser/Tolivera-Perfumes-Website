import { formatEGP } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

/** Four premium order statistics. All figures derived from real orders. */
export function OrdersStats({
  totalOrders,
  lifetimeSpend,
  delivered,
  pending,
}: {
  totalOrders: number | null;
  lifetimeSpend: number | null;
  delivered: number | null;
  pending: number | null;
}) {
  const stats: { label: string; value: string | null }[] = [
    { label: "Total orders", value: totalOrders != null ? String(totalOrders) : null },
    { label: "Lifetime spend", value: lifetimeSpend != null ? formatEGP(lifetimeSpend) : null },
    { label: "Delivered", value: delivered != null ? String(delivered) : null },
    { label: "Pending", value: pending != null ? String(pending) : null },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map(({ label, value }) => (
        <div
          key={label}
          className="rounded-3xl border border-border bg-card p-6 transition-transform duration-300 hover:-translate-y-1 hover:shadow-md"
        >
          {value === null ? (
            <Skeleton className="h-9 w-16" />
          ) : (
            <p className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {value}
            </p>
          )}
          <p className="mt-1.5 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            {label}
          </p>
        </div>
      ))}
    </div>
  );
}
