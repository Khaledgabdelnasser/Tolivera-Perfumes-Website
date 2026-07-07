"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MAIN_NAV } from "@/constants";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/shared/logo";
import { PromoBar } from "./promo-bar";
import { NavActions } from "./nav-actions";
import { MobileMenu } from "./mobile-menu";

// Transparent-at-top → solid-on-scroll header. useSyncExternalStore keeps it
// SSR-safe (false on the server) and avoids set-state-in-effect.
function subscribe(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
}
const getSnapshot = () => window.scrollY > 8;
const getServerSnapshot = () => false;

export function Navbar() {
  const pathname = usePathname();
  const scrolled = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  // Transparent only over the homepage hero at the top; solid everywhere else.
  const isHome = pathname === "/";
  const solid = scrolled || !isHome;

  const isActive = (href: string) => {
    const base = href.split("?")[0];
    return base === "/" ? pathname === "/" : pathname === base;
  };

  return (
    <header className="sticky top-0 z-40">
      <PromoBar />
      <div
        className={cn(
          "border-b transition-colors duration-300",
          solid
            ? "border-border bg-background/80 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/70"
            : "border-transparent",
        )}
      >
        <div className="container flex h-16 items-center justify-between gap-4 lg:grid lg:grid-cols-[auto_1fr_auto]">
          <div className="flex items-center gap-2">
            <MobileMenu />
            <Logo />
          </div>

          <nav className="hidden items-center justify-center gap-8 lg:flex">
            {MAIN_NAV.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "relative py-1 text-sm font-medium transition-colors",
                  isActive(item.href)
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
                <span
                  className={cn(
                    "absolute -bottom-0.5 left-0 h-0.5 w-full origin-left scale-x-0 rounded-full bg-primary transition-transform",
                    isActive(item.href) && "scale-x-100",
                  )}
                />
              </Link>
            ))}
          </nav>

          <NavActions />
        </div>
      </div>
    </header>
  );
}

export default Navbar;
