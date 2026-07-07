import { shopPath } from "@/constants";
import type { Product } from "@/lib/types";
import { ProductCarousel } from "./product-carousel";

export function BestSellers({ products }: { products: Product[] }) {
  if (products.length === 0) return null;
  return (
    <section className="container py-16">
      <ProductCarousel
        title="Best Sellers"
        viewAllHref={shopPath({ sort: "best_sellers" })}
        products={products}
      />
    </section>
  );
}
