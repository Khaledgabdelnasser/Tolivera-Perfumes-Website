import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { pageRoutes } from "@/constants";

/**
 * Premium empty-bag state — minimal perfume-bottle line art, reassuring copy,
 * and a single CTA. Used by both the cart drawer and the full cart page.
 */
export function EmptyCartState({
  onExplore,
  className,
}: {
  onExplore?: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center px-6 py-16 text-center",
        className
      )}
    >
      <PerfumeLineArt className="h-28 w-28 text-primary/70" />
      <h3 className="mt-6 font-display text-2xl font-medium tracking-tight">
        Your bag is waiting.
      </h3>
      <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
        Discover fragrances crafted to linger long after the moment passes.
      </p>
      <Link
        href={pageRoutes.SHOP}
        onClick={onExplore}
        className="group mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Explore collection
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}

/** Minimal single-stroke perfume bottle. */
function PerfumeLineArt({ className }: { className?: string }) {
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
      {/* cap */}
      <rect x="27" y="4" width="10" height="7" rx="1.5" />
      {/* neck */}
      <path d="M28.5 11h7v4h-7z" />
      {/* shoulders + body */}
      <path d="M28.5 15c-5 1.5-8.5 6-8.5 11.5V52a6 6 0 0 0 6 6h12a6 6 0 0 0 6-6V26.5c0-5.5-3.5-10-8.5-11.5" />
      {/* label line */}
      <path d="M24 34h16" strokeOpacity="0.5" />
      {/* atomizer mist */}
      <path d="M44 9c2 0 2 2 0 2M48 6c2 0 2 2 0 2M48 13c2 0 2 2 0 2" strokeOpacity="0.6" />
    </svg>
  );
}
