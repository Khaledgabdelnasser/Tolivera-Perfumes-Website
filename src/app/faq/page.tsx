import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers to common questions about ordering, delivery, and returns.",
};

const FAQS = [
  {
    q: "How long does delivery take?",
    a: "Orders are delivered across Egypt within 2–5 business days, depending on your governorate.",
  },
  {
    q: "Can I pay cash on delivery?",
    a: "Yes. Choose cash on delivery at checkout and pay the courier when your order arrives.",
  },
  {
    q: "Are your fragrances authentic?",
    a: "Always. Every bottle is sourced and sealed, and we stand behind its authenticity.",
  },
  {
    q: "What is your returns policy?",
    a: "Unopened items can be returned within 14 days. For hygiene reasons, opened fragrances are only returnable if faulty.",
  },
  {
    q: "Do I need an account to order?",
    a: "You can browse and build a bag as a guest, but you'll create an account at checkout so we can save your details and orders.",
  },
  {
    q: "How do I track my order?",
    a: "Sign in and visit your Orders page to see the latest status of each order.",
  },
];

export default function FaqPage() {
  return (
    <div className="container py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-accent" />
          Help centre
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Frequently asked questions
        </h1>
        <div className="mt-8 space-y-3">
          {FAQS.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl bg-card px-5 shadow-sm ring-1 ring-border/60 transition open:ring-primary/30"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-medium">
                {item.q}
                <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <p className="pb-5 text-sm leading-relaxed text-muted-foreground">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
