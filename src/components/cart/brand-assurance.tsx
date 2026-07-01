import { RotateCcw, Sparkles, Sprout, Wallet } from "lucide-react";

import { Reveal } from "@/components/shared/reveal";

/**
 * Luxury reassurance grid shown beneath the cart — reinforces the brand and
 * eases purchase anxiety.
 */
const POINTS: { icon: typeof Sprout; title: string; desc: string }[] = [
  {
    icon: Sprout,
    title: "Small-batch crafted",
    desc: "Composed in limited runs, never rushed.",
  },
  {
    icon: Sparkles,
    title: "Premium ingredients",
    desc: "Botanical sources, responsibly chosen.",
  },
  {
    icon: Wallet,
    title: "Cash on delivery",
    desc: "Pay when it arrives, across Egypt.",
  },
  {
    icon: RotateCcw,
    title: "Easy returns",
    desc: "14 days, hassle-free.",
  },
];

export function BrandAssurance() {
  return (
    <section className="border-t border-border bg-card">
      <Reveal className="container grid grid-cols-2 gap-x-6 gap-y-8 py-14 sm:py-16 lg:grid-cols-4">
        {POINTS.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="flex flex-col items-start">
            <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Icon className="size-5" />
            </span>
            <h3 className="mt-4 text-sm font-semibold text-foreground">{title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {desc}
            </p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
