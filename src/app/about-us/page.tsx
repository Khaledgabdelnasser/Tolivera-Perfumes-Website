import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Leaf, ShieldCheck, Sparkles } from "lucide-react";

import { pageRoutes } from "@/constants";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/shared/reveal";

export const metadata: Metadata = {
  title: "About",
  description:
    "The story behind Tolivera Perfume — botanical luxury fragrances composed with restraint.",
};

const STORY_IMAGE =
  "https://images.pexels.com/photos/264870/pexels-photo-264870.jpeg?auto=compress&cs=tinysrgb&w=1200";

export default function AboutPage() {
  return (
    <div>
      {/* Hero — bold gradient stage */}
      <section className="relative isolate overflow-hidden text-[var(--sand-50)]">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            background: "linear-gradient(135deg, #2C4A3B 0%, #15241C 100%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 -z-10 size-80 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-28 -left-16 -z-10 size-80 rounded-full bg-[var(--brass-500)]/25 blur-3xl"
        />
        <div className="container py-24 sm:py-32">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] ring-1 ring-white/25 backdrop-blur">
            <span className="size-1.5 rounded-full bg-[var(--brass-400)]" />
            Our story
          </span>
          <h1 className="mt-5 max-w-2xl font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Composed with restraint, worn with intent.
          </h1>
          <p className="mt-5 max-w-md text-white/80">
            Botanical luxury fragrances, made in small batches and delivered with
            care across Egypt.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="container grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <Reveal className="relative">
          <div
            aria-hidden
            className="absolute -left-6 -top-6 -z-10 size-44 rounded-full bg-primary/10 blur-2xl"
          />
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-secondary shadow-md ring-1 ring-border/60 lg:aspect-square">
            <Image
              src={STORY_IMAGE}
              alt="Tolivera fragrance bottles"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </Reveal>
        <Reveal delay={120}>
          <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-accent" />
            The craft
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            A collection, not a catalogue
          </h2>
          <div className="mt-4 space-y-4 text-muted-foreground">
            <p>
              Tolivera began with a simple belief — that a fragrance should feel
              like a memory you haven&apos;t made yet. We compose scents from
              considered notes and quiet contrasts, designed to live close to the
              skin and linger long after.
            </p>
            <p>
              Every fragrance is built with the same care a fashion house brings
              to a collection: restraint over noise, craft over trend, and a
              botanical sensibility at the heart of it all.
            </p>
          </div>
        </Reveal>
      </section>

      {/* Values */}
      <section className="bg-card">
        <Reveal className="container py-16 sm:py-20">
          <div className="text-center">
            <p className="flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
              <span className="size-1.5 rounded-full bg-accent" />
              What we value
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              The Tolivera way
            </h2>
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <Value
              icon={Leaf}
              title="Botanical"
              desc="Natural, ingredient-led compositions with a quiet green sensibility."
            />
            <Value
              icon={Sparkles}
              title="Editorial"
              desc="Designed like a collection — considered, modern, and timeless."
            />
            <Value
              icon={ShieldCheck}
              title="Authentic"
              desc="Every bottle sourced and sealed, delivered across Egypt."
            />
          </div>
        </Reveal>
      </section>

      {/* CTA — bold band */}
      <section className="relative isolate overflow-hidden text-[var(--sand-50)]">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            background: "linear-gradient(135deg, #2C4A3B 0%, #15241C 100%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-28 -right-16 -z-10 size-80 rounded-full bg-[var(--brass-500)]/25 blur-3xl"
        />
        <Reveal className="container py-20 text-center sm:py-28">
          <h2 className="mx-auto max-w-2xl font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Find your signature
          </h2>
          <p className="mx-auto mt-4 max-w-md text-white/80">
            Explore the collection and discover a scent worth returning to.
          </p>
          <Button
            asChild
            size="lg"
            className="mt-8 rounded-full bg-[var(--sand-50)] text-[var(--pine-700)] hover:bg-white"
          >
            <Link href={pageRoutes.SHOP}>
              Shop fragrances
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </Reveal>
      </section>
    </div>
  );
}

function Value({
  icon: Icon,
  title,
  desc,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}) {
  return (
    <div className="rounded-2xl bg-background p-6 shadow-sm ring-1 ring-border/60">
      <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon className="size-5" />
      </span>
      <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}
