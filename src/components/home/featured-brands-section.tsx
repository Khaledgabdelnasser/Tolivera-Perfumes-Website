"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

import { pageRoutes } from "@/constants";
import type { Brand } from "@/lib/types";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeader } from "@/components/commerce/section-header";

/**
 * Featured Brands — editorial "house" tiles that help shoppers discover
 * fragrances by brand. Sits between "Explore by collection" and the brand story
 * so the homepage reads collection → house → story.
 *
 * Card style: a light card surface with an inset portrait image on top and a
 * footer (brand name + count + circular arrow) below — the SSENSE/Aesop luxury
 * layout. Presentation: a horizontal snap carousel on every breakpoint, with
 * native swipe on touch and prev/next controls on desktop.
 *
 * Renders nothing when there are no brands (no placeholders). `brands` is a prop
 * so a future CMS/API source can swap in without touching the UI.
 */
export function FeaturedBrandsSection({ brands }: { brands: Brand[] }) {
  if (!brands.length) return null;

  return (
    <section className="container py-16 sm:py-24">
      <Reveal>
        <SectionHeader
          eyebrow="Featured brands"
          title="Featured Brands"
          subtitle="Discover the houses behind our curated fragrances."
        />
        <BrandsCarousel brands={brands.slice(0, 12)} />
      </Reveal>
    </section>
  );
}

/** Horizontal snap carousel: native swipe on touch, arrow controls on desktop. */
function BrandsCarousel({ brands }: { brands: Brand[] }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [scrollable, setScrollable] = useState(false);

  const sync = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
    setScrollable(el.scrollWidth > el.clientWidth + 4);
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

  return (
    <div className="relative">
      {/* Desktop controls, floated up into the header's (now empty) right side. */}
      {scrollable && (
        <div className="absolute -top-14 right-0 hidden items-center gap-2 sm:flex">
          <CarouselButton dir="left" disabled={atStart} onClick={() => scrollByCards(-1)} />
          <CarouselButton dir="right" disabled={atEnd} onClick={() => scrollByCards(1)} />
        </div>
      )}

      <div
        ref={trackRef}
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
        style={{ scrollbarWidth: "none" }}
      >
        {brands.map((brand) => (
          <div
            key={brand.id}
            className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23%] xl:w-[15.5%]"
          >
            <BrandCard brand={brand} />
          </div>
        ))}
      </div>
    </div>
  );
}

function CarouselButton({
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
      aria-label={dir === "left" ? "Previous brands" : "Next brands"}
      className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Icon className="size-5" />
    </button>
  );
}

/**
 * A single brand tile: inset portrait image, then a footer with the brand name,
 * product count, and a circular arrow. The whole card is one link (fully
 * clickable, keyboard-focusable); the arrow is decorative.
 */
function BrandCard({ brand }: { brand: Brand }) {
  const count = brand.products_count;

  return (
    <Link
      href={`${pageRoutes.SHOP}?brand_id=${brand.id}`}
      aria-label={`Explore ${brand.name} — ${count} ${
        count === 1 ? "fragrance" : "fragrances"
      }`}
      className="group flex h-full flex-col rounded-2xl bg-card p-3 shadow-sm ring-1 ring-border/60 transition-[transform,box-shadow] duration-[250ms] ease-out hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      {/* Inset portrait image. */}
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-secondary">
        {brand.cover_image && (
          <Image
            src={brand.cover_image}
            alt={`${brand.name} fragrances`}
            fill
            loading="lazy"
            sizes="(max-width: 640px) 46vw, (max-width: 1280px) 23vw, 15vw"
            className="object-cover transition-transform duration-[250ms] ease-out group-hover:scale-105"
          />
        )}
      </div>

      {/* Footer: name + count on the left, circular arrow on the right. */}
      <div className="flex items-center justify-between gap-3 px-1.5 pb-1 pt-3.5">
        <div>
          <h3 className="font-display text-lg leading-tight text-foreground sm:text-xl">
            {brand.name}
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {count} {count === 1 ? "fragrance" : "fragrances"}
          </p>
        </div>
        <span
          aria-hidden
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground transition-colors duration-[250ms] ease-out group-hover:bg-primary group-hover:text-primary-foreground"
        >
          <ArrowRight className="size-4 transition-transform duration-[250ms] ease-out group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
