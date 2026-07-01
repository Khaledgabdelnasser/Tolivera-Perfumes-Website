import Link from "next/link";
import { ChevronRight, Heart, MapPin, Package, Settings } from "lucide-react";

import { pageRoutes } from "@/constants";

/**
 * Premium dashboard shortcut cards (Orders · Addresses · Wishlist · Settings).
 * Icon, title, description, live counter, and a hover lift.
 */
export function QuickActionCards({
  ordersCount,
  addressCount,
  wishlistCount,
}: {
  ordersCount?: number | null;
  addressCount?: number | null;
  wishlistCount?: number | null;
}) {
  const cards = [
    { href: pageRoutes.ORDERS, icon: Package, title: "Orders", desc: "Track and reorder", count: ordersCount },
    { href: pageRoutes.ADDRESSES, icon: MapPin, title: "Addresses", desc: "Manage delivery details", count: addressCount },
    { href: pageRoutes.WISHLIST, icon: Heart, title: "Wishlist", desc: "Saved fragrances", count: wishlistCount },
    { href: pageRoutes.SETTINGS, icon: Settings, title: "Settings", desc: "Password & security", count: null },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map(({ href, icon: Icon, title, desc, count }) => (
        <Link
          key={title}
          href={href}
          className="group flex min-h-[150px] flex-col justify-between rounded-3xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:p-6"
        >
          <div className="flex items-start justify-between">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Icon className="size-5" />
            </span>
            {typeof count === "number" && count > 0 && (
              <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-xs font-semibold text-primary-foreground">
                {count}
              </span>
            )}
          </div>
          <div className="mt-4 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-display text-lg font-medium leading-tight">{title}</h3>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">{desc}</p>
            </div>
            <ChevronRight className="size-5 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
          </div>
        </Link>
      ))}
    </div>
  );
}
