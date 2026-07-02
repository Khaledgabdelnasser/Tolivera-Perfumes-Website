import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type WishlistSort = "recent" | "price_asc" | "price_desc" | "name";

/** Count + sort control above the wishlist items. Controlled. */
export function WishlistToolbar({
  count,
  sort,
  onSort,
}: {
  count: number;
  sort: WishlistSort;
  onSort: (value: WishlistSort) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">
        {count} {count === 1 ? "item" : "items"} saved
      </p>

      <Select value={sort} onValueChange={(value) => onSort(value as WishlistSort)}>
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
    </div>
  );
}
