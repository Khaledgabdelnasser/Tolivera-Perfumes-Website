"use client";

import { useEffect, useState } from "react";
import { SlidersHorizontal } from "lucide-react";

import { cn, formatEGP, toMinorUnits } from "@/lib/utils";
import type { Category } from "@/lib/types";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { useUpdateParams } from "./use-update-params";

/** Upper bound (EGP, major units) for the price range slider. */
const MAX_PRICE = 10000;
const PRICE_STEP = 50;

/**
 * Floating filter drawer (replaces the desktop sidebar). Right-side panel on
 * desktop, bottom sheet on mobile. Server-backed filters only — Fragrance
 * family (categories) + Type (subcategories) + a price range slider. Occasion/
 * Gender are intentionally omitted: the API has no data to serve them.
 */
export function FilterDrawer({
  current,
  categories,
}: {
  current: Record<string, string | undefined>;
  categories: Category[];
}) {
  const update = useUpdateParams(current);
  const [open, setOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  const activeCategory = categories.find((c) => c.id === current.category);
  const subs = activeCategory?.sub_categories ?? [];

  const initLo = current.min_price ? Number(current.min_price) / 100 : 0;
  const initHi = current.max_price ? Number(current.max_price) / 100 : MAX_PRICE;
  const [range, setRange] = useState<number[]>([initLo, initHi]);

  // Re-sync the slider when the price params change from outside the drawer
  // (browser back/forward, Clear all). React-endorsed "adjust state during
  // render" pattern — avoids a synchronous setState inside an effect.
  const priceKey = `${initLo}:${initHi}`;
  const [syncedPrice, setSyncedPrice] = useState(priceKey);
  if (priceKey !== syncedPrice) {
    setSyncedPrice(priceKey);
    setRange([initLo, initHi]);
  }

  // Responsive sheet side (right on desktop, bottom sheet on mobile).
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const apply = () => setIsDesktop(mq.matches);
    apply();
    mq.addEventListener?.("change", apply);
    return () => mq.removeEventListener?.("change", apply);
  }, []);

  const activeCount =
    (current.category ? 1 : 0) +
    (current.sub ? 1 : 0) +
    (current.min_price || current.max_price ? 1 : 0);

  const commitPrice = (vals: number[]) => {
    const [lo, hi] = vals;
    update({
      min_price: lo > 0 ? toMinorUnits(lo) : null,
      max_price: hi < MAX_PRICE ? toMinorUnits(hi) : null,
    });
  };

  const clearAll = () => {
    update({ category: null, sub: null, min_price: null, max_price: null });
    setRange([0, MAX_PRICE]);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-medium text-foreground transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <SlidersHorizontal className="size-4" />
          Filters
          {activeCount > 0 && (
            <span className="ml-0.5 inline-flex size-5 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-accent-foreground">
              {activeCount}
            </span>
          )}
        </button>
      </SheetTrigger>

      <SheetContent
        side={isDesktop ? "right" : "bottom"}
        className={cn(
          "gap-0 p-0",
          isDesktop
            ? "w-full sm:max-w-md"
            : "max-h-[85vh] rounded-t-2xl"
        )}
      >
        <SheetHeader className="border-b border-border px-6 py-5">
          <SheetTitle className="font-display text-2xl font-semibold tracking-tight">
            Filters
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 space-y-8 overflow-y-auto px-6 py-6">
          {/* Fragrance family (categories) */}
          {categories.length > 0 && (
            <FilterGroup title="Fragrance family">
              <div className="flex flex-wrap gap-2">
                <Pill
                  active={!current.category}
                  onClick={() => update({ category: null, sub: null })}
                >
                  All
                </Pill>
                {categories.map((c) => (
                  <Pill
                    key={c.id}
                    active={current.category === c.id}
                    onClick={() => update({ category: c.id, sub: null })}
                  >
                    {c.name}
                  </Pill>
                ))}
              </div>
            </FilterGroup>
          )}

          {/* Type (subcategories) */}
          {subs.length > 0 && (
            <FilterGroup title="Type">
              <div className="flex flex-wrap gap-2">
                {subs.map((s) => (
                  <Pill
                    key={s.id}
                    active={current.sub === s.id}
                    onClick={() =>
                      update({ sub: current.sub === s.id ? null : s.id })
                    }
                  >
                    {s.name}
                  </Pill>
                ))}
              </div>
            </FilterGroup>
          )}

          {/* Price range */}
          <FilterGroup title="Price">
            <div className="px-1">
              <Slider
                value={range}
                min={0}
                max={MAX_PRICE}
                step={PRICE_STEP}
                minStepsBetweenThumbs={1}
                onValueChange={setRange}
                onValueCommit={commitPrice}
                aria-label="Price range"
              />
              <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                <span>{formatEGP(toMinorUnits(range[0]))}</span>
                <span>
                  {range[1] >= MAX_PRICE
                    ? `${formatEGP(toMinorUnits(MAX_PRICE))}+`
                    : formatEGP(toMinorUnits(range[1]))}
                </span>
              </div>
            </div>
          </FilterGroup>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border px-6 py-4">
          <button
            type="button"
            onClick={clearAll}
            disabled={activeCount === 0}
            className="text-sm font-medium text-muted-foreground underline-offset-4 transition hover:text-foreground hover:underline disabled:cursor-not-allowed disabled:opacity-40"
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            View results
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function FilterGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="mb-3 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
        {title}
      </h3>
      {children}
    </div>
  );
}

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex h-9 items-center rounded-full px-4 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        active
          ? "bg-accent text-accent-foreground"
          : "border border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}
