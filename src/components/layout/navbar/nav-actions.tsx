"use client";

import Link from "next/link";
import { Heart, ShoppingBag, User } from "lucide-react";
import { pageRoutes } from "@/constants";
import { cn } from "@/lib/utils";
import { IconButton, iconButtonClass } from "@/components/shared/icon-button";
import { useAuth, useCart, useWishlist } from "@/components/providers";
import { SearchDialog } from "./search-dialog";

/** A count bubble for the wishlist link (cart uses IconButton's own badge). */
function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute -right-0.5 -top-0.5 grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded-full bg-primary px-1 text-[0.62rem] font-semibold text-primary-foreground">
      {count > 99 ? "99+" : count}
    </span>
  );
}

export function NavActions({ className }: { className?: string }) {
  const { itemCount, openCart } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { isAuthenticated } = useAuth();

  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      <SearchDialog />

      <Link
        href={pageRoutes.WISHLIST}
        aria-label="Wishlist"
        className={cn(iconButtonClass, "hidden sm:inline-flex")}
      >
        <Heart className="size-5" />
        <CountBadge count={wishlistCount} />
      </Link>

      <Link
        href={isAuthenticated ? pageRoutes.ACCOUNT : pageRoutes.LOGIN}
        aria-label={isAuthenticated ? "My account" : "Sign in"}
        className={cn(iconButtonClass, "hidden sm:inline-flex")}
      >
        <User className="size-5" />
      </Link>

      <IconButton label="Open cart" badge={itemCount} onClick={openCart}>
        <ShoppingBag className="size-5" />
      </IconButton>
    </div>
  );
}
