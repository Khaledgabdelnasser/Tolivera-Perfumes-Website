import type { Metadata } from "next";

import { PolicyPage, PolicySection } from "@/components/static/policy";

export const metadata: Metadata = {
  title: "Shipping & Returns",
  description: "Delivery times, shipping fees, and our returns policy.",
};

export default function ShippingReturnsPage() {
  return (
    <PolicyPage
      title="Shipping & Returns"
      intro="Everything you need to know about getting your fragrance and changing your mind."
    >
      <PolicySection title="Delivery">
        <p>
          We deliver across Egypt within 2–5 business days. Delivery times may
          vary by governorate and during peak periods.
        </p>
      </PolicySection>
      <PolicySection title="Shipping fees">
        <p>
          Shipping is calculated at checkout based on your address. Any free-
          shipping threshold will be shown in your bag before you pay.
        </p>
      </PolicySection>
      <PolicySection title="Cash on delivery">
        <p>
          Prefer to pay on arrival? Choose cash on delivery at checkout and settle
          with the courier when your order reaches you.
        </p>
      </PolicySection>
      <PolicySection title="Returns">
        <p>
          You may return unopened items within 14 days of delivery for a refund or
          exchange. For hygiene reasons, opened fragrances can only be returned if
          faulty.
        </p>
      </PolicySection>
      <PolicySection title="How to return">
        <p>
          Contact us with your order number to start a return. Once we receive and
          inspect the item, your refund is processed to the original payment
          method.
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
