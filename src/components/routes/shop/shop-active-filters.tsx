"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import {
  PRICE_BOUNDS,
  SHOP_FACETS,
  type FilterOption,
} from "@/constants";

interface Chip {
  /** Stable key. */
  id: string;
  label: string;
  /** Mutates the params to remove this chip. */
  remove: (params: URLSearchParams) => void;
}

const facetLabel = (key: string, value: string) =>
  SHOP_FACETS.find((facet) => facet.key === key)?.options.find(
    (option) => option.value === value,
  )?.label ?? value;

export function ShopActiveFilters({
  categories,
}: {
  categories: FilterOption[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const chips: Chip[] = [];

  const search = searchParams.get("search");
  if (search) {
    chips.push({
      id: `search-${search}`,
      label: `“${search}”`,
      remove: (params) => params.delete("search"),
    });
  }

  const category = searchParams.get("category");
  if (category) {
    const label =
      categories.find((option) => option.value === category)?.label ??
      category.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
    chips.push({
      id: `category-${category}`,
      label,
      remove: (params) => params.delete("category"),
    });
  }

  for (const facet of SHOP_FACETS) {
    const values = searchParams.get(facet.key)?.split(",").filter(Boolean) ?? [];
    for (const value of values) {
      chips.push({
        id: `${facet.key}-${value}`,
        label: facetLabel(facet.key, value),
        remove: (params) => {
          const next = (params.get(facet.key)?.split(",") ?? []).filter(
            (entry) => entry && entry !== value,
          );
          if (next.length) params.set(facet.key, next.join(","));
          else params.delete(facet.key);
        },
      });
    }
  }

  const min = Number(searchParams.get("min")) || PRICE_BOUNDS.min;
  const max = Number(searchParams.get("max")) || PRICE_BOUNDS.max;
  if (min > PRICE_BOUNDS.min || max < PRICE_BOUNDS.max) {
    chips.push({
      id: "price",
      label: `AED ${min} - AED ${max}`,
      remove: (params) => {
        params.delete("min");
        params.delete("max");
      },
    });
  }

  if (searchParams.get("in_stock") === "1") {
    chips.push({
      id: "in_stock",
      label: "In Stock",
      remove: (params) => params.delete("in_stock"),
    });
  }

  if (chips.length === 0) return null;

  const navigate = (params: URLSearchParams) => {
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const removeChip = (chip: Chip) => {
    const params = new URLSearchParams(searchParams.toString());
    chip.remove(params);
    navigate(params);
  };

  const clearAll = () => {
    const params = new URLSearchParams();
    const sort = searchParams.get("sort");
    const view = searchParams.get("view");
    if (sort) params.set("sort", sort);
    if (view) params.set("view", view);
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={() => removeChip(chip)}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          <span>{chip.label}</span>
          <X className="size-3.5" />
        </button>
      ))}
      <button
        type="button"
        onClick={clearAll}
        className="ml-1 text-xs font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
      >
        Clear All
      </button>
    </div>
  );
}
