"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  Settings,
  User,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/components/providers";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SafeImage } from "@/components/shared/safe-image";
import { initials } from "@/lib/helpers";
import { cn } from "@/lib/utils";
import { DEMO_IMAGES, pageRoutes, shopPath } from "@/constants";

// Every item is a real route; active state is an exact pathname match.
const NAV: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Dashboard", href: pageRoutes.ACCOUNT, icon: LayoutDashboard },
  { label: "My Orders", href: pageRoutes.ORDERS, icon: Package },
  { label: "Addresses", href: pageRoutes.ADDRESSES, icon: MapPin },
  { label: "Account Settings", href: pageRoutes.SETTINGS, icon: Settings },
];

/** Shared "My Account" profile + navigation, used on the wishlist/account pages. */
export function AccountSidebar() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <aside className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-col items-center border-b border-border px-2 pb-5 pt-3 text-center">
          <Avatar className="size-20 border border-border">
            {user?.image && <AvatarImage src={user.image} alt={user.name} />}
            <AvatarFallback className="bg-accent font-serif text-2xl text-primary">
              {user ? initials(user.name) : <User className="size-8" />}
            </AvatarFallback>
          </Avatar>
          <p className="mt-3 font-serif text-lg font-semibold text-foreground">
            {user?.name ?? "Guest"}
          </p>
          {isAuthenticated ? (
            // Loyalty tier + points are demo placeholders until the backend exposes them.
            <>
              <p className="mt-0.5 text-sm font-medium text-primary">Gold Member</p>
              <p className="text-xs text-muted-foreground">12,430 Points</p>
            </>
          ) : (
            <Link
              href={pageRoutes.LOGIN}
              className="mt-0.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Sign in to your account
            </Link>
          )}
        </div>

        <nav className="mt-4 flex flex-col gap-1">
          {NAV.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-accent text-primary"
                    : "text-foreground hover:bg-muted",
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
          {isAuthenticated && (
            <button
              type="button"
              onClick={() => void logout()}
              className="mt-1 flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
            >
              <LogOut className="size-4" />
              Log Out
            </button>
          )}
        </nav>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-secondary">
        <div className="p-5">
          <h3 className="font-serif text-xl font-semibold leading-tight text-foreground">
            The Gift of Luxury
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Exclusive gift sets for every occasion.
          </p>
          <Link
            href={shopPath({ category: "gift-sets" })}
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wide text-primary underline underline-offset-4"
          >
            Shop Gift Sets
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <SafeImage
          src={DEMO_IMAGES.gift}
          alt="TOLIVERA gift set"
          wrapperClassName="h-36 w-full"
          fit="cover"
        />
      </div>
    </aside>
  );
}
