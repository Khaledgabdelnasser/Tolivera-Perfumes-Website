import { formatEGP } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * "Your journey" — account value at a glance. All figures are real: orders
 * count, lifetime spend (sum of order totals), saved fragrances, addresses.
 */
export function AccountStats({
  totalOrders,
  lifetimeSpend,
  savedCount,
  addressCount,
}: {
  totalOrders: number | null;
  lifetimeSpend: number | null;
  savedCount: number | null;
  addressCount: number | null;
}) {
  const stats: { label: string; value: string | null }[] = [
    { label: "Total orders", value: totalOrders != null ? String(totalOrders) : null },
    { label: "Lifetime spend", value: lifetimeSpend != null ? formatEGP(lifetimeSpend) : null },
    { label: "Saved fragrances", value: savedCount != null ? String(savedCount) : null },
    { label: "Addresses", value: addressCount != null ? String(addressCount) : null },
  ];

  return (
    <section>
      <div className="mb-4 flex items-baseline gap-3">
        <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
          Your journey
        </h2>
        <span className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
          Account value
        </span>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value }) => (
          <div
            key={label}
            className="rounded-3xl border border-border bg-card p-6"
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
    </section>
  );
}
