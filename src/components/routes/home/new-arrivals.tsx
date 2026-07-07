import { shopPath } from "@/constants";
import type { Product } from "@/lib/types";
import { ProductCarousel } from "./product-carousel";

export function NewArrivals({ products }: { products: Product[] }) {
  if (products.length === 0) return null;
  return (
    <section className="container py-16">
      <ProductCarousel
        title="New Arrivals"
        viewAllHref={shopPath({ sort: "new_arrivals" })}
        products={products}
        minimal
        highlight="new"
      />
    </section>
  );
}
