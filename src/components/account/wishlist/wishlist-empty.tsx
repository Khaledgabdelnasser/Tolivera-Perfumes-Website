import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";

import { pageRoutes } from "@/constants";

/** Premium empty wishlist state. */
export function WishlistEmpty() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/50 px-6 py-20 text-center">
      <span className="flex size-20 items-center justify-center rounded-full bg-secondary text-primary/70">
        <Heart className="size-9" />
      </span>
      <h2 className="mt-6 font-display text-2xl font-medium tracking-tight">
        Your wishlist is empty
      </h2>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Save fragrances you love and revisit them anytime — they&apos;ll be
        waiting right here.
      </p>
      <Link
        href={pageRoutes.SHOP}
        className="group mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Explore collection
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}
