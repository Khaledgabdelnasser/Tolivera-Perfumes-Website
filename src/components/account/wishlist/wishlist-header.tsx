import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { pageRoutes } from "@/constants";
import type { WishlistLine } from "@/components/providers/wishlist-provider";
import { WishlistShareButton } from "./wishlist-share-button";

/** Wishlist hero — eyebrow, title, subtitle, and the share + continue actions. */
export function WishlistHeader({ items }: { items: WishlistLine[] }) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-accent" />
          Wishlist
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
          Saved fragrances
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Your curated collection of fragrances.
        </p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Link
          href={pageRoutes.SHOP}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-card px-6 text-sm font-medium text-foreground transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Continue shopping
          <ArrowRight className="size-4" />
        </Link>
        <WishlistShareButton items={items} className="w-full sm:w-auto" />
      </div>
    </div>
  );
}
