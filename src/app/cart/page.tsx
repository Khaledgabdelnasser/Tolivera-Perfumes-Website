import type { Metadata } from "next";

import { getProducts } from "@/lib/api/catalog";
import { CartContent } from "@/components/cart/cart-content";
import { CartRecommendations } from "@/components/cart/cart-recommendations";
import { BrandAssurance } from "@/components/cart/brand-assurance";

export const metadata: Metadata = {
  title: "Your Bag",
  description:
    "Review your fragrance selection — secure payment and cash on delivery across Egypt.",
};

export default async function CartPage() {
  const recommended = await getProducts({ sort: "best_sellers", limit: 6 });

  return (
    <>
      {/* Section 1 — Cart hero */}
      <section className="container pb-2 pt-10 sm:pt-14">
        <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-accent" />
          Your selection
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Shopping bag
        </h1>
        <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">
          Review your fragrance selection before checkout. Crafted compositions,
          secure payment, and cash on delivery across Egypt.
        </p>
      </section>

      {/* Section 2 + 3 — Items + order summary */}
      <div className="container py-10 sm:py-12">
        <CartContent />
      </div>

      {/* Section 4 — Recommendations */}
      <CartRecommendations products={recommended.data} />

      {/* Section 5 — Brand assurance */}
      <BrandAssurance />
    </>
  );
}
