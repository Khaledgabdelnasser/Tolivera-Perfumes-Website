import type { Metadata } from "next";
import { OrdersSection } from "@/components/routes/account";

export const metadata: Metadata = { title: "My Orders" };

export default function OrdersPage() {
  return <OrdersSection />;
}
