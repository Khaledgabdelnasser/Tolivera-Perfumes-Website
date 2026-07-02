"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";
import { LuxuryProductCard } from "@/components/commerce/luxury-product-card";

/**
 * Horizontal, arrow-driven product slider for "New arrivals" — deliberately a
 * different rhythm from the Best Sellers grid (peeking cards + index ticks)
 * so the page doesn't read as one repeated grid. Mobile: native swipe + snap;
 * desktop: prev/next controls that scroll by a card-and-a-bit.
 */
export function ProductSlider({ products }: { products: Product[] }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const sync = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    sync();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      el.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [sync]);

  const scrollByCards = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.round(el.clientWidth * 0.8), behavior: "smooth" });
  };

  if (!products.length) return null;

  return (
    <div className="relative">
      {/* Desktop controls */}
      <div className="absolute -top-14 right-0 hidden items-center gap-2 sm:flex">
        <SliderButton
          dir="left"
          disabled={atStart}
          onClick={() => scrollByCards(-1)}
        />
        <SliderButton dir="right" disabled={atEnd} onClick={() => scrollByCards(1)} />
      </div>

      <div
        ref={trackRef}
        className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:gap-6 sm:px-0 [&::-webkit-scrollbar]:hidden"
        style={{ scrollbarWidth: "none" }}
      >
        {products.map((product, i) => (
          <div
            key={product.id}
            className="w-[68%] shrink-0 snap-start sm:w-[44%] lg:w-[31%] xl:w-[23.5%]"
          >
            <div className="mb-3 flex items-baseline gap-2 text-muted-foreground">
              <span className="font-display text-lg text-primary">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="h-px flex-1 bg-border" />
            </div>
            <LuxuryProductCard product={product} />
          </div>
        ))}
      </div>
    </div>
  );
}

function SliderButton({
  dir,
  disabled,
  onClick,
}: {
  dir: "left" | "right";
  disabled: boolean;
  onClick: () => void;
}) {
  const Icon = dir === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === "left" ? "Previous products" : "Next products"}
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      )}
    >
      <Icon className="size-5" />
    </button>
  );
}
