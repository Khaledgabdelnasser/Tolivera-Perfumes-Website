"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  PRICE_BOUNDS,
  SHOP_FACETS,
  type FilterOption,
} from "@/constants";
import { cn } from "@/lib/utils";

/** Shared URL-param reader/writer for every filter control. */
function useFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /** Apply a mutation to a fresh copy of the params and navigate (resets page). */
  const update = (mutate: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams.toString());
    mutate(params);
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  /** Reset every facet but keep search / sort / view context. */
  const clearAll = () => {
    const params = new URLSearchParams();
    for (const key of ["search", "sort", "view"]) {
      const value = searchParams.get(key);
      if (value) params.set(key, value);
    }
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return { searchParams, update, clearAll };
}

const multiValues = (params: URLSearchParams, key: string) =>
  params.get(key)?.split(",").filter(Boolean) ?? [];

/** A single filter row: visual checkbox + label + facet count, fully clickable. */
function CheckRow({
  checked,
  onToggle,
  label,
  count,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={checked}
      className={cn(
        "flex w-full items-center gap-2.5 py-1.5 text-left text-sm transition-colors",
        checked ? "text-foreground" : "text-muted-foreground hover:text-foreground",
      )}
    >
      <Checkbox checked={checked} tabIndex={-1} aria-hidden className="pointer-events-none" />
      <span className="flex-1">{label}</span>
      {count != null && (
        <span className="text-xs text-muted-foreground/70">({count})</span>
      )}
    </button>
  );
}

/** Dual-handle price slider with live labels; commits to the URL on release. */
function PriceFilter({
  value,
  onCommit,
}: {
  value: [number, number];
  onCommit: (value: [number, number]) => void;
}) {
  const [local, setLocal] = useState<[number, number]>(value);

  return (
    <div className="space-y-4 px-1 pt-2">
      <div className="flex items-center justify-between text-sm font-medium text-foreground">
        <span>AED {local[0]}</span>
        <span>AED {local[1]}</span>
      </div>
      <Slider
        min={PRICE_BOUNDS.min}
        max={PRICE_BOUNDS.max}
        step={10}
        value={local}
        onValueChange={(next) => setLocal([next[0] ?? 0, next[1] ?? 0])}
        onValueCommit={(next) => onCommit([next[0] ?? 0, next[1] ?? 0])}
      />
      <p className="text-center text-xs text-muted-foreground">
        Price: AED {local[0]} — AED {local[1]}
      </p>
    </div>
  );
}

const triggerClass =
  "py-3 text-xs font-semibold uppercase tracking-[0.14em] text-foreground hover:no-underline";

/** The scrollable body shared by the desktop sidebar and the mobile sheet. */
function FilterContent({ categories }: { categories: FilterOption[] }) {
  const { searchParams, update, clearAll } = useFilters();

  const activeCategory = searchParams.get("category") ?? "";
  const inStock = searchParams.get("in_stock") === "1";
  const min = Number(searchParams.get("min")) || PRICE_BOUNDS.min;
  const max = Number(searchParams.get("max")) || PRICE_BOUNDS.max;

  const toggleCategory = (slug: string) =>
    update((params) => {
      if (params.get("category") === slug) params.delete("category");
      else params.set("category", slug);
    });

  const toggleFacet = (key: string, value: string) =>
    update((params) => {
      const next = multiValues(params, key);
      const updated = next.includes(value)
        ? next.filter((entry) => entry !== value)
        : [...next, value];
      if (updated.length) params.set(key, updated.join(","));
      else params.delete(key);
    });

  const toggleInStock = () =>
    update((params) => {
      if (params.get("in_stock") === "1") params.delete("in_stock");
      else params.set("in_stock", "1");
    });

  const commitPrice = ([lo, hi]: [number, number]) =>
    update((params) => {
      if (lo <= PRICE_BOUNDS.min) params.delete("min");
      else params.set("min", String(lo));
      if (hi >= PRICE_BOUNDS.max) params.delete("max");
      else params.set("max", String(hi));
    });

  const defaultOpen = [
    "categories",
    "price",
    ...SHOP_FACETS.map((facet) => facet.key),
    "availability",
  ];

  return (
    <div>
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-foreground">
          Filters
        </h2>
        <button
          type="button"
          onClick={clearAll}
          className="text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          Clear All
        </button>
      </div>

      <Accordion type="multiple" defaultValue={defaultOpen} className="w-full">
        <AccordionItem value="categories">
          <AccordionTrigger className={triggerClass}>Categories</AccordionTrigger>
          <AccordionContent className="pb-3">
            {categories.map((option) => (
              <CheckRow
                key={option.value}
                label={option.label}
                count={option.count}
                checked={activeCategory === option.value}
                onToggle={() => toggleCategory(option.value)}
              />
            ))}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="price">
          <AccordionTrigger className={triggerClass}>Price Range</AccordionTrigger>
          <AccordionContent className="pb-4">
            <PriceFilter
              key={`${min}-${max}`}
              value={[min, max]}
              onCommit={commitPrice}
            />
          </AccordionContent>
        </AccordionItem>

        {SHOP_FACETS.map((facet) => {
          const selected = multiValues(searchParams, facet.key);
          return (
            <AccordionItem key={facet.key} value={facet.key}>
              <AccordionTrigger className={triggerClass}>{facet.title}</AccordionTrigger>
              <AccordionContent className="pb-3">
                {facet.options.map((option) => (
                  <CheckRow
                    key={option.value}
                    label={option.label}
                    count={option.count}
                    checked={selected.includes(option.value)}
                    onToggle={() => toggleFacet(facet.key, option.value)}
                  />
                ))}
              </AccordionContent>
            </AccordionItem>
          );
        })}

        <AccordionItem value="availability" className="border-b-0">
          <AccordionTrigger className={triggerClass}>Availability</AccordionTrigger>
          <AccordionContent className="pb-3">
            <CheckRow
              label="In Stock"
              count={86}
              checked={inStock}
              onToggle={toggleInStock}
            />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

/** Desktop sidebar — sticky, hidden below `lg`. */
export function ShopFilters({ categories }: { categories: FilterOption[] }) {
  return (
    <aside className="hidden w-full lg:block">
      <div className="sticky top-24">
        <FilterContent categories={categories} />
      </div>
    </aside>
  );
}

/** Mobile trigger + slide-over sheet holding the same filters. */
export function ShopFiltersSheet({
  categories,
  activeCount,
}: {
  categories: FilterOption[];
  activeCount: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="label-caps lg:hidden">
          <SlidersHorizontal className="size-4" />
          Filters{activeCount > 0 ? ` (${activeCount})` : ""}
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[86%] max-w-sm gap-0 overflow-y-auto p-6">
        <SheetTitle className="sr-only">Filters</SheetTitle>
        <FilterContent categories={categories} />
      </SheetContent>
    </Sheet>
  );
}
