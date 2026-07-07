import Link from "next/link";
import type { SVGProps } from "react";
import { BRAND, pageRoutes } from "@/constants";
import { cn } from "@/lib/utils";

/** Diamond emblem with a four-petal flourish — the TOLIVERA mark. */
export function LogoMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden {...props}>
      <path
        d="M16 1.5 30.5 16 16 30.5 1.5 16 16 1.5Z"
        stroke="currentColor"
        strokeWidth="1.1"
        opacity="0.9"
      />
      <path
        d="M16 7c1.9 2 2.8 3.9 2.8 5.8 0 1.4-.9 2.6-2.8 4-1.9-1.4-2.8-2.6-2.8-4C13.2 10.9 14.1 9 16 7Z"
        fill="currentColor"
      />
      <path
        d="M16 25c-1.9-2-2.8-3.9-2.8-5.8 0-1.4.9-2.6 2.8-4 1.9 1.4 2.8 2.6 2.8 4 0 1.9-.9 3.8-2.8 5.8Z"
        fill="currentColor"
        opacity="0.55"
      />
      <circle cx="16" cy="16" r="1.5" fill="currentColor" />
    </svg>
  );
}

interface LogoProps {
  className?: string;
  /** Show only the emblem (mobile / tight spaces). */
  iconOnly?: boolean;
  /** Render the wordmark in a light colour (dark backgrounds like the footer). */
  invert?: boolean;
}

export function Logo({ className, iconOnly, invert }: LogoProps) {
  return (
    <Link
      href={pageRoutes.HOME}
      aria-label={`${BRAND.name} ${BRAND.suffix}`}
      className={cn("group inline-flex items-center gap-2.5", className)}
    >
      <LogoMark
        className={cn(
          "size-8 shrink-0 transition-colors",
          invert ? "text-gold" : "text-primary",
        )}
      />
      {!iconOnly && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-serif text-lg font-semibold tracking-[0.14em]",
              invert ? "text-background" : "text-foreground",
            )}
          >
            {BRAND.name}
          </span>
          <span
            className={cn(
              "text-[0.58rem] tracking-[0.4em]",
              invert ? "text-background/70" : "text-muted-foreground",
            )}
          >
            {BRAND.suffix}
          </span>
        </span>
      )}
    </Link>
  );
}
