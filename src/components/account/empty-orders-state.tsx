import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { pageRoutes } from "@/constants";

/** Premium empty state for a member with no orders yet. */
export function EmptyOrdersState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/50 px-6 py-20 text-center">
      <BagLineArt className="h-24 w-24 text-primary/70" />
      <h2 className="mt-6 font-display text-2xl font-medium tracking-tight">
        Your fragrance journey begins here.
      </h2>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Discover your first signature scent — crafted to linger long after the
        moment passes.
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

/** Minimal shopping-bag with a sprig — single stroke. */
function BagLineArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M16 22h32l-3 32a4 4 0 0 1-4 3.5H23a4 4 0 0 1-4-3.5z" />
      <path d="M24 26v-4a8 8 0 0 1 16 0v4" />
      {/* sprig */}
      <path d="M32 30c0 4 2 6 5 7-1-4-3-6-5-7z" strokeOpacity="0.6" />
      <path d="M32 30c0 4-2 6-5 7 1-4 3-6 5-7z" strokeOpacity="0.6" />
      <path d="M32 30v9" strokeOpacity="0.6" />
    </svg>
  );
}
