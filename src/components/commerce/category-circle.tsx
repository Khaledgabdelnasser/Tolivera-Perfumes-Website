import Link from "next/link";
import Image from "next/image";

import { cn } from "@/lib/utils";
import { pageRoutes } from "@/constants";
import type { Category } from "@/lib/types";

/** Soft tints cycled across the category circles for an editorial, image-1 feel. */
const TINTS = [
  "bg-[var(--pine-100)]",
  "bg-[var(--sand-200)]",
  "bg-[var(--brass-400)]/25",
  "bg-[var(--pine-200)]",
  "bg-[var(--sand-300)]",
  "bg-[var(--brass-500)]/20",
];

/** Round category portal: tinted circle (image or initial) + label below. */
export function CategoryCircle({
  category,
  index = 0,
}: {
  category: Category;
  index?: number;
}) {
  return (
    <Link
      href={`${pageRoutes.SHOP}?category=${category.id}`}
      className="group flex flex-col items-center gap-3 text-center"
    >
      <div
        className={cn(
          "relative flex size-20 items-center justify-center overflow-hidden rounded-full ring-1 ring-border/60 transition group-hover:ring-primary/40 sm:size-24",
          TINTS[index % TINTS.length]
        )}
      >
        {category.image ? (
          <Image
            src={category.image}
            alt={category.name}
            fill
            sizes="96px"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="font-display text-2xl text-primary">
            {category.name.charAt(0)}
          </span>
        )}
      </div>
      <span className="text-sm font-medium text-foreground">{category.name}</span>
      {typeof category._count?.products === "number" && (
        <span className="-mt-2 text-xs text-muted-foreground">
          {category._count.products} fragrances
        </span>
      )}
    </Link>
  );
}
