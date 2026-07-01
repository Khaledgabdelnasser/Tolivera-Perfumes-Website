import Link from "next/link";
import Image from "next/image";
import { Leaf, MapPin, Sparkles, Sprout } from "lucide-react";

import { pageRoutes } from "@/constants";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/shared/reveal";

/**
 * Editorial split brand story (PRD §5): large image on one side, narrative +
 * craft highlights on the other.
 */

const HIGHLIGHTS: { icon: typeof Leaf; title: string; desc: string }[] = [
  { icon: MapPin, title: "Founded in Egypt", desc: "Composed and bottled with local craft." },
  { icon: Sparkles, title: "Artisanal craftsmanship", desc: "Considered notes, quiet contrasts." },
  { icon: Sprout, title: "Small-batch production", desc: "Made in limited runs, never rushed." },
  { icon: Leaf, title: "Premium ingredients", desc: "Botanical sources, responsibly chosen." },
];

export function BrandStory() {
  return (
    <section className="bg-card">
      <Reveal className="container grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
        {/* Image */}
        <div className="relative">
          <div
            aria-hidden
            className="absolute -left-6 -top-6 -z-10 size-44 rounded-full bg-primary/10 blur-2xl"
          />
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-secondary shadow-md ring-1 ring-border/60 lg:aspect-square">
            <Image
              src="https://images.pexels.com/photos/4202325/pexels-photo-4202325.jpeg?auto=compress&cs=tinysrgb&w=1200"
              alt="Tolivera fragrances styled on a marble shelf"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-5 right-4 flex items-center gap-3 rounded-2xl bg-background/95 px-4 py-3 shadow-md ring-1 ring-border/60 backdrop-blur sm:right-8">
            <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Leaf className="size-4" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold text-foreground">Small-batch</p>
              <p className="text-xs text-muted-foreground">Botanical craft</p>
            </div>
          </div>
        </div>

        {/* Story */}
        <div>
          <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-accent" />
            Our story
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[2.75rem]">
            Composed with restraint, worn with intent
          </h2>
          <p className="mt-4 max-w-prose text-muted-foreground">
            Tolivera began with a simple belief — that a fragrance should feel
            like a memory you haven&apos;t made yet. Each composition is built
            from considered notes and quiet contrasts, designed to live close to
            the skin and linger in the room long after.
          </p>

          <dl className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon className="size-4" />
                </span>
                <div>
                  <dt className="text-sm font-semibold text-foreground">{title}</dt>
                  <dd className="text-xs text-muted-foreground">{desc}</dd>
                </div>
              </div>
            ))}
          </dl>

          <div className="mt-8">
            <Button asChild variant="outline" className="rounded-full">
              <Link href={pageRoutes.ABOUT_US}>Read our story</Link>
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
