"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, Search, ShoppingBag, User } from "lucide-react";

import { cn } from "@/lib/utils";
import { pageRoutes } from "@/constants";
import { useAuth } from "@/components/providers/auth-provider";
import { useCart } from "@/components/providers/cart-provider";
import { useWishlist } from "@/components/providers/wishlist-provider";

interface Tab {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  isActive: (pathname: string) => boolean;
  badge?: number;
}

/**
 * App-style bottom tab bar — the primary navigation on mobile. Hidden from
 * `lg` up, where the full top nav + mega-menu take over. The root layout adds
 * matching bottom padding so page content clears the fixed bar.
 */
export function MobileTabBar() {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const { count } = useCart();
  const { count: wishlistCount } = useWishlist();

  const tabs: Tab[] = [
    { label: "Home", href: pageRoutes.HOME, icon: Home, isActive: (p) => p === "/" },
    {
      label: "Shop",
      href: pageRoutes.SHOP,
      icon: Search,
      isActive: (p) => p.startsWith("/shop") || p.startsWith("/product"),
    },
    {
      label: "Wishlist",
      href: pageRoutes.WISHLIST,
      icon: Heart,
      isActive: (p) => p.startsWith(pageRoutes.WISHLIST),
      badge: wishlistCount,
    },
    {
      label: "Cart",
      href: pageRoutes.CART,
      icon: ShoppingBag,
      isActive: (p) => p.startsWith("/cart") || p.startsWith("/checkout"),
      badge: count,
    },
    {
      label: "Account",
      href: isAuthenticated ? pageRoutes.ACCOUNT : pageRoutes.LOGIN,
      icon: User,
      // Account covers /profile/* (except the wishlist, which is its own tab)
      // plus the auth routes.
      isActive: (p) =>
        (p.startsWith(pageRoutes.ACCOUNT) && !p.startsWith(pageRoutes.WISHLIST)) ||
        p.startsWith(pageRoutes.LOGIN) ||
        p.startsWith(pageRoutes.SIGNUP),
    },
  ];

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {tabs.map((tab) => {
          const active = tab.isActive(pathname);
          const Icon = tab.icon;
          return (
            <li key={tab.label}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                aria-label={tab.label}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <span className="relative">
                  <Icon className="size-5" />
                  {tab.badge ? (
                    <span className="absolute -right-2 -top-1.5 inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium leading-4 text-primary-foreground">
                      {tab.badge > 99 ? "99+" : tab.badge}
                    </span>
                  ) : null}
                </span>
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
