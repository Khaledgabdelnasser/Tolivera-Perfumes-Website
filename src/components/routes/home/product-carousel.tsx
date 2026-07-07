"use client";

import Link from "next/link";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { ProductCard } from "@/components/shared/product-card";
import type { Product } from "@/lib/types";

interface ProductCarouselProps {
  title: string;
  viewAllHref?: string;
  products: Product[];
  /** Minimal cards (New Arrivals) vs. detailed cards (Best Sellers). */
  minimal?: boolean;
  highlight?: "new";
}

/** Product rail with the mockup's header: TITLE ──── View all ‹ ›. */
export function ProductCarousel({
  title,
  viewAllHref,
  products,
  minimal,
  highlight,
}: ProductCarouselProps) {
  if (products.length === 0) return null;

  return (
    <Carousel opts={{ align: "start" }} className="w-full">
      <div className="mb-8 flex items-center gap-4 sm:gap-6">
        <h2 className="shrink-0 font-serif text-xl font-semibold uppercase tracking-wide text-foreground md:text-2xl">
          {title}
        </h2>
        <div className="hidden h-px flex-1 bg-border sm:block" />
        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="label-caps shrink-0 whitespace-nowrap text-muted-foreground transition-colors hover:text-primary"
          >
            View all
          </Link>
        )}
        <div className="flex shrink-0 items-center gap-2">
          <CarouselPrevious className="static size-9 translate-x-0 translate-y-0" />
          <CarouselNext className="static size-9 translate-x-0 translate-y-0" />
        </div>
      </div>

      <CarouselContent className="-ml-4">
        {products.map((product) => (
          <CarouselItem
            key={product.id}
            className="basis-4/5 pl-4 sm:basis-1/2 md:basis-1/3 lg:basis-1/4"
          >
            <ProductCard product={product} minimal={minimal} highlight={highlight} />
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}
