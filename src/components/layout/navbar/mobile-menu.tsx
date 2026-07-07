"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/logo";
import { iconButtonClass } from "@/components/shared/icon-button";
import { MAIN_NAV, pageRoutes } from "@/constants";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers";

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { isAuthenticated, logout } = useAuth();
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className={cn(iconButtonClass, "lg:hidden")}
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent side="left" className="flex w-[86%] max-w-sm flex-col p-0">
        <SheetHeader className="border-b border-border px-5 py-4 text-left">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <div onClick={close}>
            <Logo />
          </div>
        </SheetHeader>

        <nav className="flex flex-col gap-1 p-3">
          {MAIN_NAV.map((item) => {
            const base = item.href.split("?")[0];
            const active = base === "/" ? pathname === "/" : pathname === base;
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={close}
                className={cn(
                  "rounded-md px-3 py-2.5 text-[0.95rem] font-medium transition-colors",
                  active
                    ? "bg-accent text-primary"
                    : "text-foreground hover:bg-muted",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-border p-4">
          {isAuthenticated ? (
            <div className="space-y-2">
              <Button asChild variant="secondary" className="w-full">
                <Link href={pageRoutes.ACCOUNT} onClick={close}>
                  My account
                </Link>
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  close();
                  void logout();
                }}
              >
                Sign out
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Button asChild variant="outline">
                <Link href={pageRoutes.LOGIN} onClick={close}>
                  Sign in
                </Link>
              </Button>
              <Button asChild>
                <Link href={pageRoutes.SIGNUP} onClick={close}>
                  Register
                </Link>
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
