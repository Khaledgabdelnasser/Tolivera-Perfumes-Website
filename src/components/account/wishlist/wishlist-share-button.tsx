"use client";

import { Heart } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import type { WishlistLine } from "@/components/providers/wishlist-provider";

/**
 * Shares the saved fragrances (names + product links) via the Web Share API,
 * with a clipboard fallback. There's no server-side shareable wishlist, so we
 * share the real list of items rather than a (private) account URL.
 */
export function WishlistShareButton({
  items,
  className,
}: {
  items: WishlistLine[];
  className?: string;
}) {
  const disabled = items.length === 0;

  async function share() {
    if (disabled) return;
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const lines = items.map((i) => `• ${i.name} — ${origin}/product/${i.slug}`);
    const text = `My Tolivera wishlist:\n${lines.join("\n")}`;

    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: "My Tolivera wishlist", text });
        return;
      }
      await navigator.clipboard.writeText(text);
      toast.success("Wishlist copied to clipboard.");
    } catch {
      // user dismissed the share sheet — no-op
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      disabled={disabled}
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-transform duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className
      )}
    >
      <Heart className="size-4" />
      Share wishlist
    </button>
  );
}
