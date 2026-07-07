import type { Metadata } from "next";
import { getProductList } from "@/lib/api/catalog.server";
import { CartView } from "@/components/routes/cart";
import { DEMO_PRODUCTS } from "@/constants";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review the fragrances in your TOLIVERA shopping cart.",
};

export default async function CartPage() {
  // "You may also like" rail — real recommendations first, demo showroom as fallback.
  const recommended = await getProductList({ sort: "you_may_like", limit: 8 });
  const products = recommended.length ? recommended : DEMO_PRODUCTS.slice(0, 8);

  return <CartView recommended={products} />;
}
