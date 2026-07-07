import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BRAND, pageRoutes } from "@/constants";

/**
 * Landing hero. A full-bleed branded banner with the headline + CTA overlaid on
 * it. On desktop the copy sits on the left cream space; on mobile it fills the
 * screen with the copy overlaid at the bottom over a soft cream scrim.
 */
export function Hero() {
  return (
    <section className="relative -mt-16 flex min-h-[calc(100dvh-2.5rem)] flex-col justify-end overflow-hidden bg-surface lg:block lg:h-[calc(100vh-4rem)] lg:min-h-0">
      {/* Full-bleed banner */}
      <Image
        src="/assets/hero-banner.jpg"
        alt={`${BRAND.name} Extrait de Parfum`}
        fill
        priority
        sizes="100vw"
        className="object-cover object-[68%_center] lg:object-center"
      />

      {/* Mobile scrim so the overlaid copy stays legible */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 top-1/3 bg-gradient-to-t from-surface via-surface/85 to-transparent lg:hidden"
      />

      <div className="container relative z-10">
        <div className="max-w-xl pb-14 pt-24 lg:flex lg:min-h-144 lg:flex-col lg:justify-center lg:py-0">
          <p className="eyebrow mb-4">
            {BRAND.name} {BRAND.suffix}
          </p>
          <h1 className="font-serif text-4xl font-semibold leading-[1.08] text-foreground sm:text-5xl lg:text-6xl">
            The Art of
            <br />
            Luxury <span className="text-sage">Fragrance</span>
          </h1>
          <p className="mt-5 max-w-md text-base text-muted-foreground sm:text-lg">
            Experience timeless scents crafted for unforgettable moments.
          </p>
          <div className="mt-7">
            <Button asChild size="lg" className="label-caps h-12 px-7">
              <Link href={pageRoutes.SHOP}>
                Shop Collection
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Desktop: "discover our story" control near the bottle */}
      <Link
        href={pageRoutes.ABOUT_US}
        className="group absolute bottom-6 right-6 z-10 hidden items-center gap-3 text-foreground lg:flex xl:right-10"
      >
        <span className="grid size-11 place-items-center rounded-full border border-foreground/25 bg-background/60 backdrop-blur transition-colors group-hover:border-primary group-hover:text-primary">
          <Play className="size-4 fill-current" />
        </span>
        <span className="label-caps leading-tight">
          Discover
          <br />
          our story
        </span>
      </Link>
    </section>
  );
}
