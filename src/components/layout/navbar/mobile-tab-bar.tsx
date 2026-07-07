"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, ShoppingBag, Store, User } from "lucide-react";
import { pageRoutes } from "@/constants";
import { cn } from "@/lib/utils";
import { useAuth, useCart, useWishlist } from "@/components/providers";

function TabBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[0.55rem] font-semibold text-primary-foreground">
      {count > 9 ? "9+" : count}
    </span>
  );
}

const tabClass =
  "relative flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[0.65rem] font-medium transition-colors";

/**
 * App-style bottom navigation for small screens (where the desktop nav links are
 * hidden). The top-left hamburger still opens the full menu; this is quick access
 * to the primary destinations.
 */
export function MobileTabBar() {
  const pathname = usePathname();
  const { itemCount, openCart } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { isAuthenticated } = useAuth();

  const accountHref = isAuthenticated ? pageRoutes.ACCOUNT : pageRoutes.LOGIN;
  const active = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur supports-[backdrop-filter]:bg-background/85 lg:hidden"
    >
      <div className="grid grid-cols-5">
        <Link
          href={pageRoutes.HOME}
          aria-current={active("/") ? "page" : undefined}
          className={cn(tabClass, active("/") ? "text-primary" : "text-muted-foreground")}
        >
          <Home className="size-5" />
          Home
        </Link>

        <Link
          href={pageRoutes.SHOP}
          aria-current={active(pageRoutes.SHOP) ? "page" : undefined}
          className={cn(
            tabClass,
            active(pageRoutes.SHOP) ? "text-primary" : "text-muted-foreground",
          )}
        >
          <Store className="size-5" />
          Shop
        </Link>

        <Link
          href={pageRoutes.WISHLIST}
          aria-current={active(pageRoutes.WISHLIST) ? "page" : undefined}
          className={cn(
            tabClass,
            active(pageRoutes.WISHLIST) ? "text-primary" : "text-muted-foreground",
          )}
        >
          <span className="relative">
            <Heart className="size-5" />
            <TabBadge count={wishlistCount} />
          </span>
          Wishlist
        </Link>

        <button
          type="button"
          onClick={openCart}
          className={cn(tabClass, "text-muted-foreground")}
        >
          <span className="relative">
            <ShoppingBag className="size-5" />
            <TabBadge count={itemCount} />
          </span>
          Cart
        </button>

        <Link
          href={accountHref}
          aria-current={active(pageRoutes.ACCOUNT) ? "page" : undefined}
          className={cn(
            tabClass,
            active(pageRoutes.ACCOUNT) ? "text-primary" : "text-muted-foreground",
          )}
        >
          <User className="size-5" />
          Account
        </Link>
      </div>
    </nav>
  );
}
