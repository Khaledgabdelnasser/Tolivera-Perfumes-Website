import type { Metadata } from "next";

import { PolicyPage, PolicySection } from "@/components/static/policy";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that govern your use of Tolivera Perfume.",
};

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms of Service"
      updated="June 2026"
      intro="By using the Tolivera Perfume website and placing orders, you agree to the terms below."
    >
      <PolicySection title="Orders">
        <p>
          All orders are subject to acceptance and product availability. Prices
          are shown in EGP and include applicable taxes unless stated otherwise.
        </p>
      </PolicySection>
      <PolicySection title="Pricing & promotions">
        <p>
          We aim for accuracy, but errors can occur. If a price is incorrect, we
          will contact you before processing the order. Promotional prices apply
          only while a sale is active.
        </p>
      </PolicySection>
      <PolicySection title="Payment">
        <p>
          We accept card payments via Stripe and cash on delivery. Card orders are
          confirmed once payment is received; cash orders are confirmed on
          dispatch.
        </p>
      </PolicySection>
      <PolicySection title="Accounts">
        <p>
          You are responsible for keeping your account credentials secure. Notify
          us of any unauthorized use.
        </p>
      </PolicySection>
      <PolicySection title="Liability">
        <p>
          To the extent permitted by law, Tolivera Perfume is not liable for
          indirect or incidental damages arising from use of the site.
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
