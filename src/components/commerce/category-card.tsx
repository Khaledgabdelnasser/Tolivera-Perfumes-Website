import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

import { pageRoutes } from "@/constants";
import type { Category } from "@/lib/types";

/**
 * Editorial collection card: a full-bleed image with a dark bottom gradient and
 * the collection name, product count, and an arrow chip aligned along the base.
 * Hover zooms the image, lifts the card, and slides the arrow — matching the
 * Featured Brands hover language so the two homepage sections feel cohesive.
 * The whole card is one link (fully clickable, keyboard-focusable).
 */
export function CategoryCard({ category }: { category: Category }) {
  const count = category._count?.products;
  const countLabel =
    typeof count === "number"
      ? `${count} ${count === 1 ? "fragrance" : "fragrances"}`
      : null;

  return (
    <Link
      href={`${pageRoutes.SHOP}?category=${category.id}`}
      aria-label={
        countLabel
          ? `Explore ${category.name} — ${countLabel}`
          : `Explore ${category.name}`
      }
      className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-3xl bg-primary shadow-sm transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      {category.image && (
        <Image
          src={category.image}
          alt={`${category.name} collection`}
          fill
          loading="lazy"
          sizes="(max-width: 640px) 260px, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      )}

      {/* Dark bottom gradient keeps the text legible over any image. */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/25 to-transparent"
      />

      {/* Content, aligned along the base: name + count on the left, arrow right. */}
      <div className="relative z-10 flex items-center justify-between gap-3 p-5">
        <div className="min-w-0">
          <h3 className="font-display text-xl leading-tight text-background sm:text-2xl">
            {category.name}
          </h3>
          {countLabel && (
            <p className="mt-1 text-xs text-background/80">{countLabel}</p>
          )}
        </div>
        <span
          aria-hidden
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background/15 text-background ring-1 ring-background/25 backdrop-blur transition-colors duration-300 ease-out group-hover:bg-background group-hover:text-primary"
        >
          <ArrowRight className="size-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
