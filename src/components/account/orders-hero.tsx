import { formatEGP } from "@/lib/utils";

/**
 * Orders hero — dark forest gradient with glass overlay + ambient glow (same
 * visual language as the account dashboard hero). Headline + inline summary
 * stats. Presentational; figures are real.
 */
export function OrdersHero({
  ordersCount,
  wishlistCount,
  lifetimeSpend,
}: {
  ordersCount: number | null;
  wishlistCount: number | null;
  lifetimeSpend: number | null;
}) {
  const stats: { value: string; label: string }[] = [
    { value: ordersCount != null ? String(ordersCount) : "—", label: "Orders" },
    {
      value: wishlistCount != null ? String(wishlistCount) : "—",
      label: wishlistCount === 1 ? "Wishlist item" : "Wishlist items",
    },
    {
      value: lifetimeSpend != null ? formatEGP(lifetimeSpend) : "—",
      label: "Lifetime spend",
    },
  ];

  return (
    <section className="relative isolate flex min-h-[180px] flex-col justify-center overflow-hidden rounded-3xl p-7 text-[var(--sand-50)] sm:p-9">
      <div
        aria-hidden
        className="absolute inset-0 -z-30"
        style={{ background: "linear-gradient(135deg, #14372a 0%, #0d261d 100%)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 -top-24 -z-20 size-72 rounded-full bg-[var(--champagne)]/15 blur-3xl"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-white/[0.015]" />

      <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--champagne)]">
        Your purchase history
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        Orders
      </h1>
      <p className="mt-2 max-w-md text-sm text-white/75">
        Track purchases, reorder favorites, and manage deliveries.
      </p>

      <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
        {stats.map((s) => (
          <div key={s.label} className="flex items-baseline gap-2">
            <dt className="sr-only">{s.label}</dt>
            <dd className="font-display text-xl font-semibold">{s.value}</dd>
            <span className="text-xs text-white/60">{s.label}</span>
          </div>
        ))}
      </dl>
    </section>
  );
}
