import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

import { pageRoutes } from "@/constants";
import { Reveal } from "@/components/shared/reveal";

/**
 * Editorial story band slotted between product rows to break the grid rhythm
 * and reinforce the brand (PRD §6). Image + restrained narrative.
 */
export function CollectionStory() {
  return (
    <section className="container py-10 sm:py-14">
      <Reveal className="grid overflow-hidden rounded-3xl bg-card ring-1 ring-border/60 lg:grid-cols-2">
        <div className="relative min-h-72 lg:min-h-[26rem]">
          <Image
            src="https://images.pexels.com/photos/4110343/pexels-photo-4110343.jpeg?auto=compress&cs=tinysrgb&w=1200"
            alt="Tolivera fragrance styled with dried botanicals"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-16">
          <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-accent" />
            The Tolivera ethos
          </p>
          <h2 className="mt-4 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            Crafted with restraint,
            <br />
            worn with intent.
          </h2>
          <p className="mt-5 max-w-md text-muted-foreground">
            Each composition is built in small batches from considered notes and
            quiet contrasts — designed to live close to the skin and linger in
            the room long after the moment passes.
          </p>
          <div className="mt-7">
            <Link
              href={pageRoutes.ABOUT_US}
              className="group inline-flex items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Read our story
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
