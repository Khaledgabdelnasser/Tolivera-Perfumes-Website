"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  LayoutGrid,
  LogOut,
  MapPin,
  Package,
  Settings as SettingsIcon,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { pageRoutes } from "@/constants";
import { useAuth } from "@/components/providers/auth-provider";

export function initials(name?: string | null): string {
  if (!name) return "T";
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "T";
}

const NAV = [
  { label: "Overview", href: pageRoutes.ACCOUNT, icon: LayoutGrid, desc: null },
  { label: "Orders", href: pageRoutes.ORDERS, icon: Package, desc: null },
  { label: "Addresses", href: pageRoutes.ADDRESSES, icon: MapPin, desc: null },
  {
    label: "Settings",
    href: pageRoutes.SETTINGS,
    icon: SettingsIcon,
    desc: "Password & security",
  },
];

/**
 * Premium account navigation — an elevated card with the member identity, the
 * section nav (subtle active indicator), a sign-out action, and a shop promo.
 * Used both in the desktop rail and inside the mobile drawer.
 */
export function AccountSidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    toast.success("Signed out.");
    router.push(pageRoutes.HOME);
    router.refresh();
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card">
      {/* Identity */}
      <div className="flex items-center gap-3 p-5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary font-display text-lg font-semibold text-primary-foreground">
          {initials(user?.name)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold leading-tight">{user?.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="px-3 pb-2">
        <p className="px-2 pb-2 pt-1 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
          Account
        </p>
        <ul className="space-y-0.5">
          {NAV.map((item) => {
            // Overview (/profile) is exact-match only — otherwise it would be
            // active on every nested /profile/* page.
            const active =
              item.href === pageRoutes.ACCOUNT
                ? pathname === item.href
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                    active
                      ? "bg-secondary/70 font-medium text-foreground"
                      : "text-muted-foreground hover:bg-secondary/40 hover:text-foreground"
                  )}
                >
                  {active && (
                    <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
                  )}
                  <Icon
                    className={cn("size-4 shrink-0", active ? "text-primary" : "")}
                  />
                  <span className="flex-1 leading-tight">
                    {item.label}
                    {item.desc && (
                      <span className="block text-[11px] font-normal text-muted-foreground">
                        {item.desc}
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Sign out */}
      <div className="border-t border-border px-3 py-2">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-muted-foreground transition-colors hover:bg-secondary/40 hover:text-destructive"
        >
          <LogOut className="size-4 shrink-0" />
          Sign out
        </button>
      </div>

      {/* Promo */}
      <div className="p-3">
        <Link
          href={pageRoutes.SHOP}
          className="group block overflow-hidden rounded-2xl ring-1 ring-border/60"
        >
          <span className="relative block aspect-[4/3] bg-secondary">
            <Image
              src="https://images.pexels.com/photos/4110343/pexels-photo-4110343.jpeg?auto=compress&cs=tinysrgb&w=600"
              alt=""
              fill
              sizes="240px"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </span>
          <span className="block bg-card p-4">
            <span className="block font-display text-base font-medium">
              Elevate your ritual
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">
              Discover new fragrances crafted with intent.
            </span>
            <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
              Shop collection
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </span>
        </Link>
      </div>
    </div>
  );
}
