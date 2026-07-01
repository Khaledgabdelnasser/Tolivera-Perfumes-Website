"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";

import { pageRoutes } from "@/constants";

/**
 * Editorial collection hero. Left: breadcrumb, collection label, large serif
 * title, description, and two CTAs. Right: a large lifestyle image with a
 * subtle native parallax (transform on scroll, rAF + passive listener) and a
 * gentle entrance fade. Reduced-motion users get a static image.
 */
export function CollectionHero({
  label,
  title,
  description,
  categoryName,
  image,
}: {
  label: string;
  title: string;
  description: string;
  categoryName?: string | null;
  image: string;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const imageRef = useRef<HTMLDivElement | null>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener?.("change", apply);
    return () => mq.removeEventListener?.("change", apply);
  }, []);

  useEffect(() => {
    if (reduced) {
      if (imageRef.current) imageRef.current.style.transform = "";
      return;
    }
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const section = sectionRef.current;
        const img = imageRef.current;
        if (!section || !img) return;
        const rect = section.getBoundingClientRect();
        // Only compute while roughly in view; translate a fraction of offset.
        if (rect.bottom < -100 || rect.top > window.innerHeight + 100) return;
        const offset = Math.max(-60, Math.min(60, -rect.top * 0.08));
        img.style.transform = `translate3d(0, ${offset}px, 0) scale(1.12)`;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[var(--ivory)]"
    >
      <div className="container grid items-center gap-10 py-14 sm:py-16 lg:min-h-[600px] lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
        {/* Copy */}
        <div className="tol-fade-up max-w-xl">
          <nav className="text-xs text-muted-foreground" aria-label="Breadcrumb">
            <Link href={pageRoutes.HOME} className="hover:text-foreground">
              Home
            </Link>
            <span className="px-1.5">/</span>
            <Link href={pageRoutes.SHOP} className="hover:text-foreground">
              Shop
            </Link>
            {categoryName && (
              <>
                <span className="px-1.5">/</span>
                <span className="text-foreground">{categoryName}</span>
              </>
            )}
          </nav>

          <p className="mt-6 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-accent" />
            {label}
          </p>

          <h1 className="mt-4 font-display text-[2.75rem] font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            {title}
          </h1>

          <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
            {description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="#collection"
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Shop collection
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href={`${pageRoutes.HOME}#finder`}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-border bg-card px-7 text-sm font-medium text-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Sparkles className="size-4 text-accent" />
              Fragrance finder
            </Link>
          </div>
        </div>

        {/* Lifestyle image with parallax */}
        <div className="tol-fade-up relative aspect-[5/6] overflow-hidden rounded-3xl bg-secondary shadow-lg ring-1 ring-border/40 sm:aspect-[4/3] lg:aspect-[4/5]">
          <div ref={imageRef} className="absolute inset-0 will-change-transform">
            <Image
              src={image}
              alt="Tolivera fragrance, styled"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-[var(--deep-green)]/20 via-transparent to-transparent"
          />
        </div>
      </div>

      <style>{`
        .tol-fade-up { animation: tol-fade-up 0.8s cubic-bezier(0.22,1,0.36,1) both; }
        .tol-fade-up:nth-child(2) { animation-delay: 0.12s; }
        @keyframes tol-fade-up {
          from { opacity: 0; transform: translateY(28px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .tol-fade-up { animation: none !important; }
        }
      `}</style>
    </section>
  );
}
