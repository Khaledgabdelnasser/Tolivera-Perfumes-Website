import { Clock, MapPin, Star } from "lucide-react";

import type { Address } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

function relativeDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return "Today";
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** Three compact account stats for the address book. All real. */
export function AddressStats({ addresses }: { addresses: Address[] | null }) {
  const loading = addresses === null;
  const list = addresses ?? [];
  const count = list.length;
  const def = list.find((a) => a.is_default);
  const lastUpdated = list
    .map((a) => a.updated_at ?? a.created_at)
    .filter(Boolean)
    .sort()
    .at(-1);

  const stats: { icon: typeof MapPin; label: string; value: string }[] = [
    {
      icon: MapPin,
      label: "Saved addresses",
      value: `${count} ${count === 1 ? "address" : "addresses"}`,
    },
    {
      icon: Star,
      label: "Default address",
      value: def ? def.label || def.city || def.full_name : "Not set",
    },
    { icon: Clock, label: "Last updated", value: relativeDate(lastUpdated) },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {stats.map(({ icon: Icon, label, value }) => (
        <div
          key={label}
          className="flex items-center gap-3 rounded-2xl border border-border bg-card p-5"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
            <Icon className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {label}
            </p>
            {loading ? (
              <Skeleton className="mt-1 h-5 w-20" />
            ) : (
              <p className="truncate font-display text-lg font-semibold">{value}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
