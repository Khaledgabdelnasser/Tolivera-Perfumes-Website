import type { Metadata } from "next";
import { Suspense } from "react";

import { OrderConfirmation } from "@/components/checkout/order-confirmation";

export const metadata: Metadata = {
  title: "Order Confirmation",
};

export default function CheckoutSuccessPage() {
  return (
    <div className="container">
      <Suspense fallback={<div className="min-h-[50vh]" />}>
        <OrderConfirmation />
      </Suspense>
    </div>
  );
}
