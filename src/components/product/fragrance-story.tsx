import Image from "next/image";

import type { Product } from "@/lib/types";
import { Reveal } from "@/components/shared/reveal";

const FALLBACK =
  "https://images.pexels.com/photos/4110343/pexels-photo-4110343.jpeg?auto=compress&cs=tinysrgb&w=1200";

/**
 * Editorial fragrance story — a large lifestyle image beside the product's real
 * description. Self-hides when there's no description (no fabricated copy).
 */
export function FragranceStory({ product }: { product: Product }) {
  if (!product.description) return null;
  const image = product.images?.[1] ?? product.images?.[0] ?? FALLBACK;

  return (
    <section className="border-t border-border bg-card">
      <Reveal className="container grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <div className="relative order-1 aspect-[4/5] overflow-hidden rounded-3xl bg-secondary shadow-md ring-1 ring-border/50 sm:aspect-[4/3] lg:aspect-[4/5]">
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>

        <div className="order-2">
          <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-accent" />
            The story
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            An invitation to linger.
          </h2>
          <p className="mt-5 max-w-prose whitespace-pre-line leading-relaxed text-muted-foreground">
            {product.description}
          </p>
        </div>
      </Reveal>
    </section>
  );
}
