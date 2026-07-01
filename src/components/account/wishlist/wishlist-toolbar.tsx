import { LayoutGrid, List } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type WishlistSort = "recent" | "price_asc" | "price_desc" | "name";
export type WishlistView = "grid" | "list";

/** Count + sort + grid/list toggle above the wishlist items. Controlled. */
export function WishlistToolbar({
  count,
  sort,
  onSort,
  view,
  onView,
}: {
  count: number;
  sort: WishlistSort;
  onSort: (value: WishlistSort) => void;
  view: WishlistView;
  onView: (value: WishlistView) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">
        {count} {count === 1 ? "item" : "items"} saved
      </p>

      <div className="flex items-center gap-2">
        <Select
          value={sort}
          onValueChange={(value) => onSort(value as WishlistSort)}
        >
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1.5 z-10 text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
              Sort by
            </span>
            <SelectTrigger
              aria-label="Sort wishlist"
              className="min-w-[180px] rounded-xl border-border bg-card pb-1.5 pl-3.5 pr-3 pt-5 text-sm data-[size=default]:h-12 focus-visible:border-[var(--champagne)] focus-visible:ring-2 focus-visible:ring-[var(--champagne)]/30"
            >
              <SelectValue />
            </SelectTrigger>
          </div>
          <SelectContent
            position="popper"
            align="end"
            className="min-w-[var(--radix-select-trigger-width)] rounded-xl border-border"
          >
            <SelectItem value="recent">Recently added</SelectItem>
            <SelectItem value="price_asc">Price: low to high</SelectItem>
            <SelectItem value="price_desc">Price: high to low</SelectItem>
            <SelectItem value="name">Name: A–Z</SelectItem>
          </SelectContent>
        </Select>

        <div className="inline-flex h-12 items-center rounded-xl border border-border bg-card p-1">
          <ToggleButton
            label="Grid view"
            active={view === "grid"}
            onClick={() => onView("grid")}
          >
            <LayoutGrid className="size-4" />
          </ToggleButton>
          <ToggleButton
            label="List view"
            active={view === "list"}
            onClick={() => onView("list")}
          >
            <List className="size-4" />
          </ToggleButton>
        </div>
      </div>
    </div>
  );
}

function ToggleButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}
