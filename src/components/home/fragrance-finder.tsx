"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Moon, Sparkles, Sun } from "lucide-react";

import { cn } from "@/lib/utils";
import { pageRoutes } from "@/constants";
import type { Category, Product } from "@/lib/types";
import { LuxuryProductCard } from "@/components/commerce/luxury-product-card";
import { Reveal } from "@/components/shared/reveal";

/**
 * "Find Your Signature Scent" — an interactive discovery step.
 *
 * The storefront API has no scent-note / fragrance-family data, so the finder
 * is driven by the store's REAL categories (step 1) refined by an occasion
 * (step 2). Both steps drive the live recommendations below — the occasion
 * re-ranks the category's products (Day → newest, Night → best-loved, Both →
 * top-rated) so the grid visibly responds — and the same intent flows through
 * to the "Explore" link's shop sort.
 */

type Occasion = "day" | "night" | "both";

const OCCASIONS: { value: Occasion; label: string; icon: typeof Sun; sort?: string }[] = [
  { value: "day", label: "Day", icon: Sun, sort: "new_arrivals" },
  { value: "night", label: "Night", icon: Moon, sort: "best_sellers" },
  { value: "both", label: "Both", icon: Sparkles },
];

/** Recency score for a product (newest first) — real timestamp, else the isNew flag. */
function newness(p: Product): number {
  if (p.created_at) {
    const t = Date.parse(p.created_at);
    if (!Number.isNaN(t)) return t;
  }
  return p.isNew ? 1 : 0;
}

/** Re-rank a category's products by the chosen occasion so the grid visibly changes. */
function rankByOccasion(products: Product[], occasion: Occasion): Product[] {
  return [...products].sort((a, b) => {
    switch (occasion) {
      case "day":
        // Fresh & bright — newest arrivals first.
        return newness(b) - newness(a);
      case "night":
        // Signature evening scents — best sellers, then best rated.
        return b.sold_count - a.sold_count || b.rating_avg - a.rating_avg;
      default:
        // "Both" — the all-rounders: top rated, then most loved.
        return b.rating_avg - a.rating_avg || b.sold_count - a.sold_count;
    }
  });
}

export function FragranceFinder({
  categories,
  pool,
}: {
  categories: Category[];
  pool: Product[];
}) {
  const cats = categories.slice(0, 6);
  const [categoryId, setCategoryId] = useState<string>(cats[0]?.id ?? "");
  const [occasion, setOccasion] = useState<Occasion>("both");

  const activeCategory = cats.find((c) => c.id === categoryId) ?? cats[0];

  const matches = useMemo(() => {
    const inCategory = pool.filter((p) => p.category_id === categoryId);
    return rankByOccasion(inCategory, occasion).slice(0, 4);
  }, [pool, categoryId, occasion]);

  const sort = OCCASIONS.find((o) => o.value === occasion)?.sort;
  const shopHref = activeCategory
    ? `${pageRoutes.SHOP}?category=${activeCategory.id}${sort ? `&sort=${sort}` : ""}`
    : pageRoutes.SHOP;

  if (cats.length === 0) return null;

  return (
    <section
      id="finder"
      className="scroll-mt-20 bg-[var(--pine-900)] text-[var(--sand-50)]"
    >
      <Reveal className="container py-16 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-white/70">
            <span className="size-1.5 rounded-full bg-[var(--champagne)]" />
            Fragrance discovery
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[2.75rem]">
            Find your signature scent
          </h2>
          <p className="mt-4 text-white/70">
            Tell us what you&apos;re drawn to and when you&apos;ll wear it —
            we&apos;ll point you to the right place to begin.
          </p>
        </div>

        {/* Step 1 — collection (real categories) */}
        <div className="mx-auto mt-10 max-w-3xl">
          <p className="mb-3 text-center text-[11px] uppercase tracking-[0.16em] text-white/50">
            01 · Choose a collection
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {cats.map((cat) => {
              const selected = cat.id === categoryId;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setCategoryId(cat.id)}
                  className={cn(
                    "rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--champagne)]",
                    selected
                      ? "bg-[var(--champagne)] text-[var(--pine-900)]"
                      : "bg-white/10 text-white/85 ring-1 ring-white/15 hover:bg-white/15"
                  )}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2 — occasion (presentational refinement) */}
        <div className="mx-auto mt-8 max-w-3xl">
          <p className="mb-3 text-center text-[11px] uppercase tracking-[0.16em] text-white/50">
            02 · When will you wear it
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {OCCASIONS.map(({ value, label, icon: Icon }) => {
              const selected = value === occasion;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setOccasion(value)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--champagne)]",
                    selected
                      ? "bg-[var(--champagne)] text-[var(--pine-900)]"
                      : "bg-white/10 text-white/85 ring-1 ring-white/15 hover:bg-white/15"
                  )}
                >
                  <Icon className="size-4" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Recommendations */}
        <div className="mt-12">
          {matches.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {matches.map((product) => (
                <div
                  key={product.id}
                  className="rounded-2xl bg-[var(--sand-50)] p-3 text-foreground"
                >
                  <LuxuryProductCard product={product} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-sm text-white/60">
              A fresh selection is on its way for{" "}
              <span className="text-white">{activeCategory?.name}</span>.
            </p>
          )}

          <div className="mt-10 flex justify-center">
            <Link
              href={shopHref}
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-[var(--sand-50)] px-7 text-sm font-medium text-[var(--pine-800)] transition-transform duration-300 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--champagne)]"
            >
              Explore {activeCategory?.name}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
