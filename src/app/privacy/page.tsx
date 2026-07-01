import type { Metadata } from "next";

import { PolicyPage, PolicySection } from "@/components/static/policy";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Tolivera Perfume collects, uses, and protects your information.",
};

export default function PrivacyPage() {
  return (
    <PolicyPage
      title="Privacy Policy"
      updated="June 2026"
      intro="Your trust matters to us. This policy explains what we collect and how we use it when you shop with Tolivera Perfume."
    >
      <PolicySection title="Information we collect">
        <p>
          We collect the details you provide when you create an account or place
          an order — your name, email, phone number, and delivery address — along
          with order history and items you save.
        </p>
      </PolicySection>
      <PolicySection title="How we use it">
        <p>
          We use your information to process orders, arrange delivery, provide
          support, and — only with your consent — send occasional updates about
          new arrivals.
        </p>
      </PolicySection>
      <PolicySection title="Payments">
        <p>
          Card payments are processed securely by Stripe. We never store your full
          card details on our servers.
        </p>
      </PolicySection>
      <PolicySection title="Your choices">
        <p>
          You can view and update your details, addresses, and saved items from
          your account at any time, or contact us to request deletion.
        </p>
      </PolicySection>
      <PolicySection title="Contact">
        <p>
          Questions about your privacy? Reach us through our contact page and we
          will be glad to help.
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
