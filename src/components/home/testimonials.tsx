import { Quote, Star } from "lucide-react";

import { cn } from "@/lib/utils";
import { Reveal } from "@/components/shared/reveal";

/**
 * Premium testimonials (PRD §7): large review cards with avatar, name,
 * location and rating, anchored by an aggregate score. Static, on-brand copy —
 * swap for real reviews when an endpoint is available.
 */

const AGGREGATE = { score: "4.9", outOf: "5", count: "2,000+" };

const REVIEWS: {
  name: string;
  location: string;
  rating: number;
  quote: string;
}[] = [
  {
    name: "Layla H.",
    location: "Cairo",
    rating: 5,
    quote:
      "The scent lasts all day and feels so refined. Tolivera has quietly become my signature — I get asked about it constantly.",
  },
  {
    name: "Omar S.",
    location: "Giza",
    rating: 5,
    quote:
      "Beautiful packaging and fast delivery. I gifted a set and they absolutely loved it. The whole experience feels considered.",
  },
  {
    name: "Nour A.",
    location: "Alexandria",
    rating: 5,
    quote:
      "Botanical, warm, never overpowering — exactly the understated luxury I was after. It lingers in the room long after.",
  },
];

export function Testimonials() {
  return (
    <section className="bg-card">
      <Reveal className="container py-16 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_2.1fr] lg:items-center lg:gap-16">
          {/* Aggregate */}
          <div className="text-center lg:text-left">
            <p className="flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground lg:justify-start">
              <span className="size-1.5 rounded-full bg-accent" />
              What customers say
            </p>
            <div className="mt-4 flex items-end justify-center gap-2 lg:justify-start">
              <span className="font-display text-6xl font-semibold leading-none text-foreground">
                {AGGREGATE.score}
              </span>
              <span className="pb-1 text-2xl text-muted-foreground">
                /{AGGREGATE.outOf}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-center gap-1 text-accent lg:justify-start">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-5 fill-accent" />
              ))}
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              from <span className="font-medium text-foreground">{AGGREGATE.count}</span>{" "}
              happy customers across Egypt
            </p>
          </div>

          {/* Cards */}
          <div className="grid gap-5 sm:grid-cols-3">
            {REVIEWS.map((r) => (
              <figure
                key={r.name}
                className="flex flex-col rounded-3xl bg-background p-6 shadow-sm ring-1 ring-border/60 transition duration-300 hover:-translate-y-0.5 hover:shadow-md"
              >
                <Quote className="size-7 text-accent" />
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-foreground/90">
                  {r.quote}
                </blockquote>
                <div className="mt-5 flex items-center gap-1 text-accent">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} className="size-4 fill-accent" />
                  ))}
                </div>
                <figcaption className="mt-4 flex items-center gap-3 border-t border-border/60 pt-4">
                  <Avatar name={r.name} />
                  <div className="leading-tight">
                    <p className="text-sm font-semibold text-foreground">{r.name}</p>
                    <p className="text-xs text-muted-foreground">{r.location}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-lg font-medium text-primary",
        className
      )}
      aria-hidden
    >
      {name.charAt(0)}
    </span>
  );
}
