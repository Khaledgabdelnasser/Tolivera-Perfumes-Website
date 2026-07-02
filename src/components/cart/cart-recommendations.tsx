import type { Product } from "@/lib/types";
import { Reveal } from "@/components/shared/reveal";
import { LuxuryProductCard } from "@/components/commerce/luxury-product-card";

/**
 * "You may also like" — a small edit of products beneath the cart to lift AOV.
 * Uses the luxury card (quick add / quick view built in). Server component.
 */
export function CartRecommendations({ products }: { products: Product[] }) {
  const picks = products.slice(0, 4);
  if (picks.length === 0) return null;

  return (
    <section className="container py-14 sm:py-20">
      <Reveal>
        <div className="mb-8 text-center sm:mb-10">
          <p className="flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-accent" />
            Complete the ritual
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            You may also like
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
          {picks.map((product) => (
            <LuxuryProductCard key={product.id} product={product} />
          ))}
        </div>
      </Reveal>
    </section>
  );
}
