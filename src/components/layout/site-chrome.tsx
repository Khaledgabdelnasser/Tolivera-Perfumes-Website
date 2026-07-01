"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lock } from "lucide-react";

import { pageRoutes } from "@/constants";

/**
 * Wraps page content with the storefront chrome (header + footer + mobile tab
 * bar). Two exceptions:
 *  - auth routes (/login, /register) render bare — the (auth) layout handles them;
 *  - the checkout step gets a reduced "secure checkout" header (no nav/footer/tabs)
 *    to minimize distraction. The success page keeps the full chrome.
 * `header`/`footer` are passed in as already-rendered elements so this stays a
 * thin client gate around server-rendered chrome.
 */
const BARE_PREFIXES = ["/login", "/register"];

export function SiteChrome({
  header,
  footer,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (BARE_PREFIXES.some((p) => pathname.startsWith(p))) {
    return <>{children}</>;
  }

  if (pathname === pageRoutes.CHECKOUT) {
    return (
      <div className="flex min-h-screen flex-col">
        <CheckoutHeader />
        <div className="flex-1">{children}</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col pb-16 lg:pb-0">
      {header}
      <div className="flex-1">{children}</div>
      {footer}
    </div>
  );
}

function CheckoutHeader() {
  return (
    <header className="border-b border-border">
      <div className="container flex h-16 items-center justify-between">
        <Link
          href={pageRoutes.HOME}
          className="font-display text-xl font-semibold tracking-tight text-primary"
        >
          TOLIVERA
        </Link>
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="size-3.5" /> Secure checkout
        </span>
      </div>
    </header>
  );
}
