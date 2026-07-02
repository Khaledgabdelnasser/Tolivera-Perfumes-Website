"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

/**
 * Round icon button for product cards that shares the product via the Web Share
 * API (native share sheet on mobile), falling back to copying the product link
 * to the clipboard. Stops propagation so it works over a card's stretched link.
 */
export function ShareButton({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  async function share(e: React.MouseEvent) {
    // Sit above the card's stretched link.
    e.preventDefault();
    e.stopPropagation();

    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = `${origin}/product/${product.slug}`;

    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: product.name, text: product.name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard.");
    } catch {
      // user dismissed the share sheet, or clipboard was blocked — no-op
    }
  }

  return (
    <button
      type="button"
      aria-label={`Share ${product.name}`}
      onClick={share}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-full bg-background/80 text-foreground backdrop-blur transition hover:bg-background",
        className
      )}
    >
      <Share2 className="size-4" />
    </button>
  );
}
