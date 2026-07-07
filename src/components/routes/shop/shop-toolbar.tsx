"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LayoutGrid, List } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { ProductSort } from "@/lib/types";

const SORT_OPTIONS = [
  { value: "best_sellers", label: "Best Selling" },
  { value: "new_arrivals", label: "New Arrivals" },
  { value: "recommended", label: "Recommended" },
  { value: "you_may_like", label: "You May Like" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

export type ShopView = "grid" | "list";

interface ShopToolbarProps {
  sort: ProductSort;
  view: ShopView;
}

export function ShopToolbar({ sort, view }: ShopToolbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const setParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set(key, value);
    // Sorting changes the result window; the view toggle does not.
    if (key !== "view") params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return (
    <div className="flex items-center gap-3 sm:gap-5">
      <div className="flex items-center gap-2">
        <span className="hidden text-sm text-muted-foreground sm:inline">Sort by</span>
        <Select value={sort} onValueChange={(value) => setParam("sort", value)}>
          <SelectTrigger className="h-9 w-[150px] text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="hidden items-center gap-2 md:flex">
        <span className="text-sm text-muted-foreground">View</span>
        <div className="flex items-center gap-1 rounded-md border border-border p-0.5">
          <ViewButton
            active={view === "grid"}
            onClick={() => setParam("view", "grid")}
            label="Grid view"
          >
            <LayoutGrid className="size-4" />
          </ViewButton>
          <ViewButton
            active={view === "list"}
            onClick={() => setParam("view", "list")}
            label="List view"
          >
            <List className="size-4" />
          </ViewButton>
        </div>
      </div>
    </div>
  );
}

function ViewButton({
  active,
  onClick,
  label,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "grid size-7 place-items-center rounded transition-colors",
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
