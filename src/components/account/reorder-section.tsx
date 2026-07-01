import { Package, RotateCcw } from "lucide-react";

import { formatEGP } from "@/lib/utils";
import type { Order } from "@/lib/types";
import { useReorder } from "./use-reorder";

/**
 * "Loved before" — distinct fragrances from past orders with one-click reorder.
 * Order items carry name + price (real) but no image, so a brand tile stands in
 * for the thumbnail.
 */
export function ReorderSection({ orders }: { orders: Order[] }) {
  const reorder = useReorder();

  const seen = new Set<string>();
  const picks: { product_id: string; name: string; unit_price: number }[] = [];
  for (const order of orders) {
    for (const item of order.items ?? []) {
      if (!item.product_id || seen.has(item.product_id)) continue;
      seen.add(item.product_id);
      picks.push({
        product_id: item.product_id,
        name: item.name,
        unit_price: item.unit_price,
      });
      if (picks.length >= 4) break;
    }
    if (picks.length >= 4) break;
  }

  if (picks.length === 0) return null;

  return (
    <section>
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
          Loved before
        </h2>
        <span className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
          One-click reorder
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {picks.map((item) => (
          <div
            key={item.product_id}
            className="flex flex-col rounded-3xl border border-border bg-card p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
          >
            <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Package className="size-5" />
            </span>
            <h3 className="mt-3 line-clamp-2 flex-1 text-sm font-medium leading-snug">
              {item.name}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {formatEGP(item.unit_price)}
            </p>
            <button
              type="button"
              onClick={() => reorder([{ product_id: item.product_id, quantity: 1 }])}
              className="mt-3 inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary text-sm font-medium text-primary-foreground transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <RotateCcw className="size-3.5" />
              Buy again
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
