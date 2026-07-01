import type { Metadata } from "next";

import { getProducts } from "@/lib/api/catalog";
import { OrdersDashboard } from "@/components/account/orders-dashboard";

export const metadata: Metadata = {
  title: "Orders",
};

export default async function OrdersPage() {
  // Public best-sellers seed the "Recommended for you" block (account/orders
  // data itself is fetched client-side with the member's token).
  const recommended = await getProducts({ sort: "best_sellers", limit: 6 });

  return <OrdersDashboard recommended={recommended.data} />;
}
