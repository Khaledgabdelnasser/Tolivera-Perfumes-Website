import type { Product } from "@/lib/types";
import { LuxuryProductCard } from "./luxury-product-card";

/**
 * Horizontal, snap-scrolling rail on mobile; a tidy grid from `sm` up. Used for
 * "New arrivals" / "Best sellers" / "You may also like".
 */
export function ProductRail({ products }: { products: Product[] }) {
  if (!products.length) return null;

  return (
    <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden">
      {products.map((product) => (
        <div key={product.id} className="w-44 shrink-0 snap-start sm:w-auto">
          <LuxuryProductCard product={product} />
        </div>
      ))}
    </div>
  );
}
