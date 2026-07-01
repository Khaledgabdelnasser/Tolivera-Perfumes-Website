import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ShoppingBag, Trash2, Zap } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { pageRoutes } from "@/constants";
import { useCart } from "@/components/providers/cart-provider";
import {
  useWishlist,
  type WishlistLine,
} from "@/components/providers/wishlist-provider";
import { Price } from "@/components/commerce/price";
import type { WishlistView } from "./wishlist-toolbar";

/**
 * Luxury wishlist card. Horizontal in "list" view (image · details · actions),
 * vertical in "grid" view and on mobile. Move-to-bag adds to the cart and
 * removes from the wishlist; Buy now adds then heads to checkout.
 *
 * Category + description are real (when present); scent/volume "tags" are
 * intentionally omitted — the API has no such data.
 */
export function WishlistCard({
  line,
  view,
}: {
  line: WishlistLine;
  view: WishlistView;
}) {
  const { addBySnapshot, openMiniCart } = useCart();
  const { remove } = useWishlist();
  const router = useRouter();
  const [busy, setBusy] = useState<null | "move" | "buy">(null);
  const horizontal = view === "list";

  const snapshot = {
    product_id: line.product_id,
    name: line.name,
    slug: line.slug,
    image: line.image,
    price: line.price,
    effective_price: line.effective_price,
    on_sale: line.on_sale,
  };

  async function moveToBag() {
    if (busy) return;
    setBusy("move");
    try {
      await addBySnapshot(snapshot, 1);
      await remove(line.product_id);
      openMiniCart();
    } catch {
      toast.error("Couldn't move it to your bag.");
    } finally {
      setBusy(null);
    }
  }

  async function buyNow() {
    if (busy) return;
    setBusy("buy");
    try {
      await addBySnapshot(snapshot, 1);
      router.push(pageRoutes.CHECKOUT);
    } catch {
      toast.error("Couldn't start checkout.");
      setBusy(null);
    }
  }

  const href = `/product/${line.slug}`;

  return (
    <article
      className={cn(
        "group relative rounded-3xl border border-border bg-card p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:p-5",
        horizontal ? "flex flex-col sm:flex-row sm:gap-5" : "flex flex-col"
      )}
    >
      {/* Image */}
      <div
        className={cn(
          "relative",
          horizontal && "sm:w-48 sm:shrink-0 lg:w-56"
        )}
      >
        <Link
          href={href}
          className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-secondary"
        >
          {line.image && (
            <Image
              src={line.image}
              alt={line.name}
              fill
              sizes="(max-width: 640px) 100vw, 224px"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          )}
        </Link>
        <button
          type="button"
          onClick={() => remove(line.product_id)}
          aria-label={`Remove ${line.name} from wishlist`}
          className="absolute right-2 top-2 inline-flex size-9 items-center justify-center rounded-full bg-background/90 text-muted-foreground shadow-sm backdrop-blur transition hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Trash2 className="size-4" />
        </button>
      </div>

      {/* Content + actions */}
      <div
        className={cn("flex flex-1 flex-col", horizontal ? "mt-4 sm:mt-0" : "mt-4")}
      >
        <div className="flex-1">
          {line.category && (
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              {line.category}
            </p>
          )}
          <h3 className="mt-1 font-display text-xl font-medium leading-tight tracking-tight">
            <Link href={href} className="hover:underline">
              {line.name}
            </Link>
          </h3>
          <Price
            className="mt-2 text-base"
            price={line.price}
            effectivePrice={line.effective_price}
            onSale={line.on_sale}
          />
          {line.description && (
            <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {line.description}
            </p>
          )}
        </div>

        <div
          className={cn(
            "mt-5 flex gap-2",
            horizontal ? "flex-col sm:flex-row" : "flex-col"
          )}
        >
          <button
            type="button"
            onClick={moveToBag}
            disabled={busy !== null}
            className={cn(
              "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-border bg-card text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-secondary/40 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              horizontal && "sm:flex-1"
            )}
          >
            <ShoppingBag className="size-4" />
            {busy === "move" ? "Moving…" : "Move to bag"}
          </button>
          <button
            type="button"
            onClick={buyNow}
            disabled={busy !== null}
            className={cn(
              "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              horizontal && "sm:flex-1"
            )}
          >
            <Zap className="size-4" />
            {busy === "buy" ? "Starting…" : "Buy now"}
          </button>
        </div>
      </div>
    </article>
  );
}
