"use client";

import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";

import { pageRoutes } from "@/constants";
import type { Category } from "@/lib/types";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface MobileNavProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
}

/**
 * The "browse by category" menu on mobile, opened from the header's menu
 * button. Quick destinations (Home/Wishlist/Cart/Account) live in the bottom
 * tab bar; this sheet is for the full catalog tree + secondary links.
 */
export function MobileNav({ open, onOpenChange, categories }: MobileNavProps) {
  const close = () => onOpenChange(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-[88%] max-w-sm gap-0 p-0">
        <SheetHeader className="border-b border-border">
          <SheetTitle className="text-left font-display text-lg font-semibold tracking-tight text-primary">
            TOLIVERA
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {/* Search */}
          <form action={pageRoutes.SHOP} className="relative mb-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              name="search"
              placeholder="Search fragrances"
              className="h-11 w-full rounded-md border border-input bg-card pl-9 pr-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
            />
          </form>

          {/* Categories accordion */}
          <nav className="flex flex-col">
            <details className="group border-b border-border" open>
              <summary className="flex cursor-pointer list-none items-center justify-between py-3 text-sm font-medium">
                Shop
                <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
              </summary>
              <ul className="pb-3">
                <li>
                  <Link
                    href={pageRoutes.SHOP}
                    onClick={close}
                    className="block py-2 pl-3 text-sm text-muted-foreground hover:text-foreground"
                  >
                    All Fragrances
                  </Link>
                </li>
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`${pageRoutes.SHOP}?category=${cat.id}`}
                      onClick={close}
                      className="block py-2 pl-3 text-sm text-muted-foreground hover:text-foreground"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>

            <Link
              href={`${pageRoutes.SHOP}?sort=new_arrivals`}
              onClick={close}
              className="border-b border-border py-3 text-sm font-medium"
            >
              New Arrivals
            </Link>
            <Link
              href={`${pageRoutes.SHOP}?sort=best_sellers`}
              onClick={close}
              className="border-b border-border py-3 text-sm font-medium"
            >
              Best Sellers
            </Link>
            <Link
              href={pageRoutes.ABOUT_US}
              onClick={close}
              className="border-b border-border py-3 text-sm font-medium"
            >
              About
            </Link>
            <Link
              href={pageRoutes.CONTACT_US}
              onClick={close}
              className="border-b border-border py-3 text-sm font-medium"
            >
              Contact
            </Link>
          </nav>
        </div>
      </SheetContent>
    </Sheet>
  );
}
