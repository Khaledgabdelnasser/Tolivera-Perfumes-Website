"use client";

import { cn } from "@/lib/utils";
import { useUpdateParams } from "./use-update-params";

/** Segmented sort control (replaces the native <select>). Maps to API sorts. */
const SORT_TABS = [
  { value: "new_arrivals", label: "Newest" },
  { value: "recommended", label: "Popular" },
  { value: "best_sellers", label: "Best Sellers" },
  { value: "price_asc", label: "Price ↑" },
  { value: "price_desc", label: "Price ↓" },
] as const;

export function SortTabs({
  current,
}: {
  current: Record<string, string | undefined>;
}) {
  const update = useUpdateParams(current);
  const active = current.sort ?? "new_arrivals";

  return (
    <div
      role="radiogroup"
      aria-label="Sort products"
      className="-mx-4 flex items-center gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
      style={{ scrollbarWidth: "none" }}
    >
      <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1">
        {SORT_TABS.map((tab) => {
          const selected = active === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => update({ sort: tab.value })}
              className={cn(
                "h-9 shrink-0 whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
