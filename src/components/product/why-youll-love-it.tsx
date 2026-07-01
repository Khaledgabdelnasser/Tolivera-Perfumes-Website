import { Hourglass, MapPin, Sparkles, Sprout, Wallet } from "lucide-react";

import { Reveal } from "@/components/shared/reveal";

/**
 * "Why you'll love it" — brand-level value props (not fabricated per-product
 * specs). Large icon grid.
 */
const POINTS: { icon: typeof Sprout; title: string }[] = [
  { icon: Sprout, title: "Small-batch crafted" },
  { icon: Sparkles, title: "Premium ingredients" },
  { icon: Hourglass, title: "Long-lasting formula" },
  { icon: Wallet, title: "Cash on delivery" },
  { icon: MapPin, title: "Made in Egypt" },
];

export function WhyYoullLoveIt() {
  return (
    <section className="container py-16 sm:py-24">
      <Reveal>
        <div className="text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-accent" />
            The Tolivera difference
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Why you&apos;ll love it
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
          {POINTS.map(({ icon: Icon, title }) => (
            <div key={title} className="flex flex-col items-center gap-3 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon className="size-6" />
              </span>
              <h3 className="text-sm font-semibold text-foreground">{title}</h3>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
