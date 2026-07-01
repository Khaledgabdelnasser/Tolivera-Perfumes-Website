import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Star } from "lucide-react";

import { pageRoutes } from "@/constants";
import type { Banner } from "@/lib/types";

/**
 * Editorial two-column hero (PRD: "Crafted to linger").
 *
 * Left: eyebrow, serif headline, description, primary + secondary CTA, social
 * proof. Right: a large bottle on a soft champagne glow, with floating
 * fragrance-note chips and drifting ambient particles.
 *
 * Intentionally a Server Component: all motion is CSS (scoped <style> + a
 * `prefers-reduced-motion` guard), so the hero ships zero client JS and the
 * bottle is a `priority` LCP image.
 */

const FALLBACK_BOTTLE =
  "https://images.pexels.com/photos/1961791/pexels-photo-1961791.jpeg?auto=compress&cs=tinysrgb&w=1100";

// Floating note chips — positioned around the bottle (percent offsets), each
// with its own gentle float delay so they don't bob in unison.
const NOTES: { label: string; pos: string; delay: string }[] = [
  { label: "Bergamot", pos: "left-[2%] top-[14%]", delay: "0s" },
  { label: "Rose", pos: "right-[1%] top-[30%]", delay: "0.8s" },
  { label: "Amber", pos: "left-[6%] bottom-[20%]", delay: "1.6s" },
  { label: "Musk", pos: "right-[6%] bottom-[10%]", delay: "2.4s" },
];

// Ambient particles — deterministic positions so SSR and client agree. Each
// carries its own drift distance/opacity/duration via CSS custom properties.
const PARTICLES: {
  style: React.CSSProperties;
}[] = [
  { style: { left: "12%", top: "20%", ["--d" as string]: "9s", ["--delay" as string]: "0s", ["--drift-x" as string]: "14px", ["--drift-y" as string]: "-130px", ["--drift-opacity" as string]: "0.6" } },
  { style: { left: "78%", top: "16%", ["--d" as string]: "11s", ["--delay" as string]: "1.5s", ["--drift-x" as string]: "-18px", ["--drift-y" as string]: "-150px", ["--drift-opacity" as string]: "0.45" } },
  { style: { left: "30%", top: "62%", ["--d" as string]: "10s", ["--delay" as string]: "3s", ["--drift-x" as string]: "20px", ["--drift-y" as string]: "-120px", ["--drift-opacity" as string]: "0.5" } },
  { style: { left: "64%", top: "70%", ["--d" as string]: "12s", ["--delay" as string]: "0.7s", ["--drift-x" as string]: "-12px", ["--drift-y" as string]: "-160px", ["--drift-opacity" as string]: "0.55" } },
  { style: { left: "48%", top: "40%", ["--d" as string]: "13s", ["--delay" as string]: "2.2s", ["--drift-x" as string]: "16px", ["--drift-y" as string]: "-140px", ["--drift-opacity" as string]: "0.4" } },
];

export function Hero({ banner }: { banner?: Banner | null }) {
  const bottle = banner?.image ?? FALLBACK_BOTTLE;
  const ctaHref = banner?.link_url ?? pageRoutes.SHOP;

  return (
    <section
      aria-label="Tolivera fragrances"
      className="relative isolate -mt-16 overflow-hidden text-[var(--sand-50)]"
      style={{
        background: "linear-gradient(155deg, #14372a 0%, #0d261d 100%)",
      }}
    >
      <style>{`
        @keyframes tol-hero-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-16px); }
        }
        @keyframes tol-hero-chip {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-9px); }
        }
        @keyframes tol-hero-drift {
          0% { transform: translate(0,0); opacity: 0; }
          15%, 85% { opacity: var(--drift-opacity, 0.5); }
          100% { transform: translate(var(--drift-x, 12px), var(--drift-y, -130px)); opacity: 0; }
        }
        @keyframes tol-hero-in {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .tol-hero-bottle { animation: tol-hero-float 7s ease-in-out infinite; }
        .tol-hero-chip { animation: tol-hero-chip 5s ease-in-out infinite; }
        .tol-hero-particle { animation: tol-hero-drift var(--d, 11s) linear infinite; animation-delay: var(--delay, 0s); }
        .tol-hero-reveal { animation: tol-hero-in 0.8s cubic-bezier(0.22,1,0.36,1) both; }
        @media (prefers-reduced-motion: reduce) {
          .tol-hero-bottle, .tol-hero-chip, .tol-hero-particle, .tol-hero-reveal { animation: none !important; }
          .tol-hero-particle { opacity: 0; }
        }
      `}</style>

      {/* Ambient washes */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-1/4 -z-10 size-[34rem] rounded-full bg-[var(--champagne)]/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 bottom-0 -z-10 size-[26rem] rounded-full bg-white/5 blur-3xl"
      />

      <div className="container grid items-center gap-12 pb-16 pt-28 sm:pb-20 lg:min-h-[100svh] lg:max-h-[940px] lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:py-0">
        {/* ---------------- Left: copy ---------------- */}
        <div className="order-2 max-w-xl lg:order-1">
          <span
            className="tol-hero-reveal inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] ring-1 ring-white/20 backdrop-blur"
            style={{ animationDelay: "0.05s" }}
          >
            <span className="size-1.5 rounded-full bg-[var(--champagne)]" />
            Botanical eau de parfum
          </span>

          <h1
            className="tol-hero-reveal mt-6 font-display text-[2.6rem] font-semibold leading-[1.03] tracking-tight sm:text-6xl lg:text-[5rem]"
            style={{ animationDelay: "0.15s" }}
          >
            Crafted to linger.
            <span className="block text-[var(--champagne)]">
              Designed to be remembered.
            </span>
          </h1>

          <p
            className="tol-hero-reveal mt-6 max-w-md text-base leading-relaxed text-white/80 sm:text-lg"
            style={{ animationDelay: "0.3s" }}
          >
            Botanical compositions built from considered notes and quiet
            contrasts — made to live close to the skin and linger in the room
            long after.
          </p>

          <div
            className="tol-hero-reveal mt-9 flex flex-wrap items-center gap-3"
            style={{ animationDelay: "0.45s" }}
          >
            <Link
              href={ctaHref}
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-[var(--sand-50)] px-7 text-sm font-medium text-[var(--pine-700)] shadow-lg transition-transform duration-300 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--pine-800)]"
            >
              Shop the collection
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href={pageRoutes.ABOUT_US}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-white/30 px-7 text-sm font-medium text-[var(--sand-50)] transition-colors duration-300 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Discover the story
            </Link>
          </div>

          {/* Social proof */}
          <div
            className="tol-hero-reveal mt-10 flex items-center gap-4"
            style={{ animationDelay: "0.6s" }}
          >
            <span className="flex items-center gap-0.5 text-[var(--champagne)]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-4 fill-[var(--champagne)]" />
              ))}
            </span>
            <p className="text-sm text-white/75">
              <span className="font-semibold text-white">4.9/5</span> · Loved by
              2,000+ across Egypt
            </p>
          </div>
        </div>

        {/* ---------------- Right: bottle + notes + particles ---------------- */}
        <div className="relative order-1 flex justify-center lg:order-2 lg:justify-end">
          <div className="relative w-full max-w-md">
            {/* Particles (decorative) */}
            <div aria-hidden className="pointer-events-none absolute inset-0">
              {PARTICLES.map((p, i) => (
                <span
                  key={i}
                  className="tol-hero-particle absolute size-1.5 rounded-full bg-[var(--champagne)]"
                  style={p.style}
                />
              ))}
            </div>

            {/* Glow behind the bottle */}
            <div
              aria-hidden
              className="absolute left-1/2 top-1/2 -z-10 size-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--champagne)]/15 blur-3xl sm:size-[26rem]"
            />

            {/* Bottle */}
            <div className="tol-hero-bottle relative mx-auto aspect-[3/4] w-64 overflow-hidden rounded-[2rem] shadow-2xl ring-1 ring-white/15 sm:w-80 lg:w-[24rem]">
              <Image
                src={bottle}
                alt={banner?.title ?? "Tolivera signature fragrance"}
                fill
                priority
                sizes="(max-width: 1024px) 80vw, 24rem"
                className="object-cover"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-white/10"
              />
            </div>

            {/* Floating note chips */}
            {NOTES.map((note) => (
              <span
                key={note.label}
                className={`tol-hero-chip absolute z-10 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-[var(--pine-800)] shadow-lg ring-1 ring-black/5 backdrop-blur ${note.pos}`}
                style={{ animationDelay: note.delay }}
              >
                <span className="size-1.5 rounded-full bg-[var(--champagne)]" />
                {note.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
