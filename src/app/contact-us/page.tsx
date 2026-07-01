import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { ContactForm } from "@/components/static/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the Tolivera Perfume team.",
};

export default function ContactPage() {
  return (
    <div className="container py-12 sm:py-16">
      <div className="mx-auto max-w-4xl">
        <PageHeader
          eyebrow="Get in touch"
          title="Contact us"
          subtitle="Questions about an order, a fragrance, or a return? We'd love to help."
        />

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-4">
            <ContactRow icon={Mail} label="Email" value="hello@tolivera.com" />
            <ContactRow icon={Phone} label="Phone" value="+20 100 000 0000" />
            <ContactRow icon={MapPin} label="Studio" value="Cairo, Egypt" />
            <p className="px-1 text-sm text-muted-foreground">
              We typically respond within one business day.
            </p>
          </div>

          <div className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border/60 sm:p-8">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}

function ContactRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-card p-4 shadow-sm ring-1 ring-border/60">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon className="size-4" />
      </span>
      <div className="text-sm">
        <p className="font-medium text-foreground">{label}</p>
        <p className="text-muted-foreground">{value}</p>
      </div>
    </div>
  );
}
