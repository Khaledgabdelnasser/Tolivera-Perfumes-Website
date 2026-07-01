"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Menu } from "lucide-react";

import { pageRoutes } from "@/constants";
import { useAuth } from "@/components/providers/auth-provider";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { AccountSidebar, initials } from "./account-sidebar";

/**
 * Shared account chrome: premium sidebar (rail + mobile drawer). Auth-required
 * pages redirect guests to login; pages that pass `allowGuest` (e.g. the
 * wishlist) render their content without the sidebar for signed-out shoppers.
 */
export function AccountShell({
  children,
  allowGuest = false,
}: {
  children: React.ReactNode;
  allowGuest?: boolean;
}) {
  const { user, status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);

  useEffect(() => {
    if (!allowGuest && status === "unauthenticated") {
      router.replace(`${pageRoutes.LOGIN}?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [allowGuest, status, router, pathname]);

  // Close the mobile drawer on route change — adjust state during render to
  // avoid a setState inside an effect.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Still resolving the session, or redirecting a guest off an auth-only page.
  if (status === "loading" || (!allowGuest && status !== "authenticated")) {
    return (
      <div className="container py-12">
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    );
  }

  // Guests on an allowGuest page get the content without the account sidebar.
  if (status !== "authenticated") {
    return <div className="container py-6 sm:py-10">{children}</div>;
  }

  return (
    <div className="container py-6 sm:py-10">
      {/* Mobile account bar with drawer trigger */}
      <div className="mb-5 flex items-center justify-between gap-3 lg:hidden">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-display text-base font-semibold text-primary-foreground">
            {initials(user?.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold leading-tight">
              {user?.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
          </div>
        </div>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium">
            <Menu className="size-4" />
            Menu
          </SheetTrigger>
          <SheetContent side="left" className="w-[88%] max-w-sm overflow-y-auto p-4">
            <SheetTitle className="sr-only">Account menu</SheetTitle>
            <SheetDescription className="sr-only">
              Navigate your Tolivera account.
            </SheetDescription>
            <AccountSidebar />
          </SheetContent>
        </Sheet>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
          <AccountSidebar />
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
