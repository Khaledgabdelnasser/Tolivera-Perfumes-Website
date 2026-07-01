import { Search } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type OrderFilter = "ALL" | "PENDING" | "DELIVERED" | "CANCELLED";
export type OrderSort = "newest" | "oldest" | "highest" | "lowest";

const CHIPS: { value: OrderFilter; label: string }[] = [
  { value: "ALL", label: "All orders" },
  { value: "PENDING", label: "Pending" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELLED", label: "Cancelled" },
];

/** Status chips + search + sort. Controlled by the orders dashboard. */
export function OrdersFilterBar({
  status,
  onStatus,
  query,
  onQuery,
  sort,
  onSort,
}: {
  status: OrderFilter;
  onStatus: (value: OrderFilter) => void;
  query: string;
  onQuery: (value: string) => void;
  sort: OrderSort;
  onSort: (value: OrderSort) => void;
}) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div
        className="-mx-1 flex gap-2 overflow-x-auto px-1 [&::-webkit-scrollbar]:hidden"
        style={{ scrollbarWidth: "none" }}
        role="group"
        aria-label="Filter orders by status"
      >
        {CHIPS.map((chip) => {
          const active = status === chip.value;
          return (
            <button
              key={chip.value}
              type="button"
              aria-pressed={active}
              onClick={() => onStatus(chip.value)}
              className={cn(
                "h-9 shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                active
                  ? "bg-accent text-accent-foreground"
                  : "border border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground"
              )}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 lg:w-56 lg:flex-none">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search orders"
            aria-label="Search orders"
            className="h-10 w-full rounded-full border border-border bg-card pl-9 pr-3 text-sm outline-none transition focus-visible:border-[var(--champagne)] focus-visible:ring-2 focus-visible:ring-[var(--champagne)]/30"
          />
        </div>
        <Select
          value={sort}
          onValueChange={(value) => onSort(value as OrderSort)}
        >
          <SelectTrigger
            aria-label="Sort orders"
            className="min-w-[160px] shrink-0 rounded-full border-border bg-card px-4 text-sm data-[size=default]:h-10 focus-visible:border-[var(--champagne)] focus-visible:ring-2 focus-visible:ring-[var(--champagne)]/30"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent
            position="popper"
            align="end"
            className="rounded-xl border-border"
          >
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="oldest">Oldest first</SelectItem>
            <SelectItem value="highest">Total: high to low</SelectItem>
            <SelectItem value="lowest">Total: low to high</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
