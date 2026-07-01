import type { Product } from "@/lib/types";
import { Reveal } from "@/components/shared/reveal";
import { ProductSlider } from "@/components/home/product-slider";

/**
 * "You may also like" — a luxury horizontal carousel where the product image
 * dominates. Reuses the home slider (arrow-driven, snap-scroll).
 */
export function RecommendedProducts({ products }: { products: Product[] }) {
  if (products.length === 0) return null;

  return (
    <section className="border-t border-border py-16 sm:py-24">
      <div className="container">
        <Reveal>
          <div className="mb-8 text-center sm:mb-12">
            <p className="flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
              <span className="size-1.5 rounded-full bg-accent" />
              More to discover
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              You may also like
            </h2>
          </div>
          <ProductSlider products={products} />
        </Reveal>
      </div>
    </section>
  );
}
