"use client";

import Link from "next/link";
import { Heart } from "lucide-react";

import { cn } from "@/lib/utils";
import { pageRoutes } from "@/constants";
import { useWishlist } from "@/components/providers/wishlist-provider";

/** Header wishlist icon with a live saved-count badge. */
export function WishlistButton({ className }: { className?: string }) {
  const { count } = useWishlist();

  return (
    <Link
      href={pageRoutes.WISHLIST}
      aria-label={`Wishlist, ${count} ${count === 1 ? "item" : "items"}`}
      className={cn(
        "relative inline-flex size-10 items-center justify-center rounded-md text-foreground hover:bg-secondary",
        className
      )}
    >
      <Heart className="size-5" />
      {count > 0 && (
        <span className="absolute right-1 top-1 inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium leading-4 text-primary-foreground">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
