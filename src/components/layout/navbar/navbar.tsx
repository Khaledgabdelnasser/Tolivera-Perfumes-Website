"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Search, User } from "lucide-react";

import { cn } from "@/lib/utils";
import { pageRoutes, SORT_OPTIONS } from "@/constants";
import type { Category } from "@/lib/types";
import { useAuth } from "@/components/providers/auth-provider";
import { CartButton } from "@/components/cart/cart-button";
import { MiniCart } from "@/components/cart/mini-cart";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { SearchOverlay } from "@/components/search/search-overlay";
import { MobileNav } from "./mobile-nav";
import { MobileTabBar } from "./mobile-tab-bar";

const PRIMARY_LINKS = [
  { label: "New Arrivals", href: `${pageRoutes.SHOP}?sort=new_arrivals` },
  { label: "Best Sellers", href: `${pageRoutes.SHOP}?sort=best_sellers` },
  { label: "About", href: pageRoutes.ABOUT_US },
];

export function SiteHeader({ categories }: { categories: Category[] }) {
  const pathname = usePathname();
  const [elevated, setElevated] = useState(false);
  const [compact, setCompact] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  // Sticky header that stays visible but shrinks when scrolling down and
  // expands again when scrolling up (PRD: compact on scroll-down).
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setElevated(y > 8);
      if (y < 140) setCompact(false);
      else if (y > lastY + 6) setCompact(true);
      else if (y < lastY - 6) setCompact(false);
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The home hero is a full-bleed dark stage the navbar floats over. Stay
  // transparent until the user scrolls or opens a panel, then become solid.
  const overHero = pathname === pageRoutes.HOME;
  const transparent =
    overHero && !elevated && !searchOpen && !megaOpen && !mobileOpen;

  // Color fragments that flip between "over the dark hero" and "solid".
  const iconBtn = transparent
    ? "text-white hover:bg-white/10"
    : "text-foreground hover:bg-secondary";
  const logoColor = transparent ? "text-white" : "text-primary";
  const linkStrong = transparent
    ? "text-white hover:text-white/80"
    : "text-foreground hover:text-primary";
  const linkMuted = transparent
    ? "text-white/80 hover:text-white"
    : "text-muted-foreground hover:text-foreground";

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 transition-colors duration-300",
          transparent
            ? "bg-transparent text-white"
            : "bg-background/95 backdrop-blur",
          !transparent && elevated
            ? "border-b border-border shadow-sm"
            : "border-b border-transparent"
        )}
      >
      <div
        className={cn(
          "container flex items-center justify-between gap-4 transition-[height] duration-300",
          compact ? "h-12" : "h-16"
        )}
      >
        {/* Left: mobile toggle + wordmark */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
            className={cn(
              "-ml-2 inline-flex size-10 items-center justify-center rounded-md transition-colors lg:hidden",
              iconBtn
            )}
          >
            <Menu className="size-5" />
          </button>
          <Link
            href={pageRoutes.HOME}
            className={cn(
              "font-display text-xl font-semibold tracking-tight transition-colors",
              logoColor
            )}
          >
            TOLIVERA
          </Link>
        </div>

        {/* Center: desktop nav */}
        <nav className="hidden items-center gap-8 lg:flex">
          <div
            className="relative"
            onMouseEnter={() => setMegaOpen(true)}
            onMouseLeave={() => setMegaOpen(false)}
          >
            <Link
              href={pageRoutes.SHOP}
              className={cn(
                "py-5 text-sm font-medium transition-colors",
                linkStrong
              )}
              aria-expanded={megaOpen}
            >
              Shop
            </Link>
            {megaOpen && (
              <MegaMenu
                categories={categories}
                onNavigate={() => setMegaOpen(false)}
              />
            )}
          </div>
          {PRIMARY_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={cn("text-sm transition-colors", linkMuted)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right: utility icons */}
        <div className="flex items-center gap-0.5 sm:gap-1">
          <button
            type="button"
            aria-label="Search"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((v) => !v)}
            className={cn(
              "inline-flex size-10 items-center justify-center rounded-md transition-colors",
              searchOpen ? "bg-primary text-primary-foreground" : iconBtn
            )}
          >
            <Search className="size-5" />
          </button>
          {/* On mobile these live in the bottom tab bar. */}
          <WishlistButton className={cn("hidden lg:inline-flex", iconBtn)} />
          <IconLink
            href={isAuthenticated ? pageRoutes.ACCOUNT : pageRoutes.LOGIN}
            label={isAuthenticated ? "My account" : "Sign in"}
            icon={User}
            className={cn("hidden lg:inline-flex", iconBtn)}
          />
          <CartButton className={cn("hidden lg:inline-flex", iconBtn)} />
        </div>
      </div>

        <MobileNav
          open={mobileOpen}
          onOpenChange={setMobileOpen}
          categories={categories}
        />
      </header>

      {/* Fullscreen search overlay — rendered outside the backdrop-blurred
          <header> so its `position: fixed` is relative to the viewport, not the
          header's containing block. */}
      {searchOpen && (
        <SearchOverlay
          onClose={() => setSearchOpen(false)}
          categories={categories}
        />
      )}

      <MobileTabBar />
      <MiniCart />
    </>
  );
}

function IconLink({
  href,
  label,
  icon: Icon,
  className,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-md text-foreground hover:bg-secondary",
        className
      )}
    >
      <Icon className="size-5" />
    </Link>
  );
}

function MegaMenu({
  categories,
  onNavigate,
}: {
  categories: Category[];
  onNavigate: () => void;
}) {
  const featuredImage =
    categories.find((c) => c.image)?.image ??
    "https://images.pexels.com/photos/1190829/pexels-photo-1190829.jpeg?auto=compress&cs=tinysrgb&w=600";

  return (
    <div className="absolute left-1/2 top-full z-50 w-screen max-w-5xl -translate-x-1/2 px-4">
      <div className="grid grid-cols-12 gap-8 rounded-xl border border-border bg-popover p-8 shadow-lg">
        {/* Categories */}
        <div className="col-span-7">
          <p className="mb-4 text-xs uppercase tracking-[0.16em] text-muted-foreground">
            By category
          </p>
          {categories.length === 0 ? (
            <Link
              href={pageRoutes.SHOP}
              onClick={onNavigate}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Browse all fragrances →
            </Link>
          ) : (
            <div className="grid grid-cols-3 gap-6">
              {categories.slice(0, 6).map((cat) => (
                <div key={cat.id}>
                  <Link
                    href={`${pageRoutes.SHOP}?category=${cat.id}`}
                    onClick={onNavigate}
                    className="group flex items-center gap-2.5 text-sm font-medium text-foreground hover:text-primary"
                  >
                    {cat.image && (
                      <span className="relative size-9 shrink-0 overflow-hidden rounded-md bg-secondary ring-1 ring-border/60">
                        <Image
                          src={cat.image}
                          alt=""
                          fill
                          sizes="36px"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      </span>
                    )}
                    {cat.name}
                  </Link>
                  {cat.sub_categories && cat.sub_categories.length > 0 && (
                    <ul className="mt-2 space-y-1.5">
                      {cat.sub_categories.slice(0, 5).map((sub) => (
                        <li key={sub.id}>
                          <Link
                            href={`${pageRoutes.SHOP}?category=${cat.id}&sub=${sub.id}`}
                            onClick={onNavigate}
                            className="text-sm text-muted-foreground hover:text-foreground"
                          >
                            {sub.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sort shortcuts */}
        <div className="col-span-3">
          <p className="mb-4 text-xs uppercase tracking-[0.16em] text-muted-foreground">
            Explore
          </p>
          <ul className="space-y-2">
            {SORT_OPTIONS.filter((s) =>
              ["new_arrivals", "best_sellers", "recommended", "you_may_like"].includes(
                s.value
              )
            ).map((s) => (
              <li key={s.value}>
                <Link
                  href={`${pageRoutes.SHOP}?sort=${s.value}`}
                  onClick={onNavigate}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Featured preview */}
        <div className="col-span-2">
          <Link
            href={`${pageRoutes.SHOP}?sort=best_sellers`}
            onClick={onNavigate}
            className="group relative flex h-full min-h-44 flex-col justify-end overflow-hidden rounded-lg bg-secondary p-4 text-white transition"
          >
            <Image
              src={featuredImage}
              alt=""
              fill
              sizes="220px"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--pine-900)]/85 via-[var(--pine-900)]/25 to-transparent" />
            <span className="relative font-display text-lg leading-tight">The Edit</span>
            <span className="relative mt-1 text-xs text-white/85">
              Our most-loved selection →
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
