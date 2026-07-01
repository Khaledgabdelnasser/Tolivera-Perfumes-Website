import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react";

import { getBanners, getBrands, getCategories, getProducts } from "@/lib/api/catalog";
import { pageRoutes } from "@/constants";
import { SITE_DESCRIPTION } from "@/lib/seo";
import type { Banner, Product } from "@/lib/types";

export const metadata: Metadata = {
  title: { absolute: "Tolivera Perfume — Botanical Luxury Fragrances" },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Tolivera Perfume — Botanical Luxury Fragrances",
    description: SITE_DESCRIPTION,
    url: "/",
  },
};
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeader } from "@/components/commerce/section-header";
import { ProductRail } from "@/components/commerce/product-rail";
import { Hero } from "@/components/home/hero";
import { FragranceFinder } from "@/components/home/fragrance-finder";
import { ProductSlider } from "@/components/home/product-slider";
import { BrandStory } from "@/components/home/brand-story";
import { CollectionsSection } from "@/components/home/collections-section";
import { FeaturedBrandsSection } from "@/components/home/featured-brands-section";
import { Testimonials } from "@/components/home/testimonials";
import { LifestyleGallery } from "@/components/home/lifestyle-gallery";

export default async function Home() {
  const [heroBanners, promoBanners, categories, newArrivals, bestSellers, brands] =
    await Promise.all([
      getBanners("HERO"),
      getBanners("PROMO"),
      getCategories(),
      getProducts({ sort: "new_arrivals", limit: 8 }),
      getProducts({ sort: "best_sellers", limit: 8 }),
      getBrands(),
    ]);

  const hero = heroBanners.data[0] ?? null;
  const promo = promoBanners.data[0] ?? null;

  // Pool that powers the fragrance finder's live recommendations (deduped).
  const pool: Product[] = Array.from(
    new Map(
      [...bestSellers.data, ...newArrivals.data].map((p) => [p.id, p])
    ).values()
  );

  return (
    <>
      {/* 1 — Hero */}
      <Hero banner={hero} />

      {/* 2 — Best sellers (products immediately) */}
      {bestSellers.data.length > 0 && (
        <section className="container py-16 sm:py-24">
          <Reveal>
            <SectionHeader
              eyebrow="Most loved fragrances"
              title="Best sellers"
              href={`${pageRoutes.SHOP}?sort=best_sellers`}
              linkLabel="View all"
            />
            <ProductRail products={bestSellers.data.slice(0, 8)} />
          </Reveal>
        </section>
      )}

      <FeatureStrip />

      {/* 3 — Fragrance discovery (real categories) */}
      {categories.data.length > 0 && (
        <FragranceFinder categories={categories.data} pool={pool} />
      )}

      {/* 4 — Explore by collection (editorial collection grid) */}
      {categories.data.length > 0 && (
        <CollectionsSection categories={categories.data} />
      )}

      {/* 4.5 — Featured brands (discover by house). Hidden entirely when empty. */}
      {brands.data.length > 0 && (
        <FeaturedBrandsSection brands={brands.data} />
      )}

      {/* 5 — Brand story */}
      <BrandStory />

      {/* 6 — New arrivals (horizontal slider — a different rhythm). The slider
           owns the top-right corner with its own prev/next controls, so the
           header intentionally omits a "View all" link (they'd overlap). */}
      {newArrivals.data.length > 0 && (
        <section className="container py-16 sm:py-24">
          <Reveal>
            <SectionHeader eyebrow="Just in" title="New arrivals" />
            <ProductSlider products={newArrivals.data.slice(0, 8)} />
          </Reveal>
        </section>
      )}

      {promo && <PromoBanner banner={promo} />}

      {/* 7 — Testimonials */}
      <Testimonials />

      {/* 8 — Lifestyle / community gallery */}
      <LifestyleGallery />

      {/* Trust + 9 — Final CTA */}
      <WhyTolivera />
      <SignatureCTA />
    </>
  );
}

function FeatureStrip() {
  const points = [
    { icon: Truck, title: "Free shipping", desc: "On orders over EGP 1,500" },
    { icon: ShieldCheck, title: "Secure checkout", desc: "Card or cash on delivery" },
    { icon: RotateCcw, title: "Easy returns", desc: "14-day, hassle-free" },
    { icon: Wallet, title: "Cash on delivery", desc: "Pay when it arrives" },
  ];

  return (
    <section className="container pb-4">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-border/60 shadow-sm ring-1 ring-border/60 lg:grid-cols-4">
        {points.map((point) => (
          <div
            key={point.title}
            className="flex items-center gap-3 bg-card px-4 py-5 sm:px-6"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <point.icon className="size-5" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold text-foreground">
                {point.title}
              </p>
              <p className="text-xs text-muted-foreground">{point.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function PromoBanner({ banner }: { banner: Banner }) {
  
  return (
    <section className="container py-8">
      <Reveal className="relative grid overflow-hidden rounded-3xl bg-gradient-to-r from-[var(--sand-200)] to-[var(--sand-100)] ring-1 ring-border/60 sm:grid-cols-2">
        <div className="relative z-10 flex flex-col justify-center p-8 sm:p-12 lg:p-16">
          <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-accent" />
            Special offer
          </p>
          <h3 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            {banner.title ?? "Limited-time on selected fragrances"}
          </h3>
          {banner.subtitle && (
            <p className="mt-3 max-w-sm text-muted-foreground">{banner.subtitle}</p>
          )}
          <div className="mt-6">
            <Button asChild size="lg" className="rounded-full">
              <Link href={banner.link_url ?? pageRoutes.SHOP}>
                Shop the sale
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
        <div className="relative min-h-52 sm:min-h-full">
          {banner.image ? (
            <Image
              src={banner.image}
              alt={banner.title ?? "Promotion"}
              fill
              sizes="(max-width: 640px) 100vw, 640px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-secondary">
              <span className="font-display text-5xl text-muted-foreground/40">
                Tolivera
              </span>
            </div>
          )}
        </div>
      </Reveal>
    </section>
  );
}

function WhyTolivera() {
  const points = [
    { icon: ShieldCheck, title: "100% authentic", desc: "Sourced and sealed, always." },
    { icon: Truck, title: "Nationwide delivery", desc: "Fast, tracked across Egypt." },
    { icon: Wallet, title: "Cash on delivery", desc: "Pay when it arrives." },
    { icon: RotateCcw, title: "Easy returns", desc: "14-day, hassle-free." },
  ];

  return (
    <section className="container py-16 sm:py-24">
      <Reveal className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {points.map((point) => (
          <div
            key={point.title}
            className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border/60 transition hover:shadow-md"
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
              <point.icon className="size-5" />
            </span>
            <h3 className="mt-4 text-sm font-semibold text-foreground">
              {point.title}
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">{point.desc}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}

function SignatureCTA() {
  return (
    <section className="relative isolate overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background: "linear-gradient(135deg, #14372a 0%, #0d261d 100%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 -z-10 size-80 rounded-full bg-white/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-28 -left-16 -z-10 size-80 rounded-full bg-[var(--champagne)]/25 blur-3xl"
      />
      <Reveal className="container py-20 text-center text-[var(--sand-50)] sm:py-28">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] ring-1 ring-white/25 backdrop-blur">
          <span className="size-1.5 rounded-full bg-[var(--champagne)]" />
          The Tolivera promise
        </span>
        <h2 className="mx-auto mt-5 max-w-2xl font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
          Find your signature scent
        </h2>
        <p className="mx-auto mt-4 max-w-md text-white/80">
          Authentic, sealed, and delivered across Egypt — with cash on delivery
          and easy returns. Begin with the fragrance that feels like you.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button
            asChild
            size="lg"
            className="rounded-full bg-[var(--sand-50)] text-[var(--pine-700)] hover:bg-white"
          >
            <Link href={pageRoutes.SHOP}>
              Shop the collection
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="rounded-full border-white/40 bg-transparent text-[var(--sand-50)] hover:bg-white/10 hover:text-white"
          >
            <Link href={pageRoutes.ABOUT_US}>Our story</Link>
          </Button>
        </div>
      </Reveal>
    </section>
  );
}
