import Link from "next/link";

import { pageRoutes } from "@/constants";
import { FloatingFragranceNotes } from "./floating-fragrance-notes";

/**
 * Atmospheric auth brand panel. Layered depth — gradient mesh + soft light
 * blooms + drifting fragrance particles + a faint perfume silhouette + a thin
 * glass overlay — kept extremely subtle. Full-height on desktop, a 42vh hero on
 * mobile. All motion is CSS and reduced-motion safe.
 */

const PARTICLES: React.CSSProperties[] = [
  { left: "16%", top: "24%", ["--d" as string]: "12s", ["--delay" as string]: "0s", ["--dx" as string]: "16px", ["--dy" as string]: "-120px", ["--o" as string]: "0.5" },
  { left: "72%", top: "20%", ["--d" as string]: "14s", ["--delay" as string]: "2s", ["--dx" as string]: "-18px", ["--dy" as string]: "-150px", ["--o" as string]: "0.4" },
  { left: "40%", top: "64%", ["--d" as string]: "13s", ["--delay" as string]: "1s", ["--dx" as string]: "20px", ["--dy" as string]: "-130px", ["--o" as string]: "0.45" },
  { left: "84%", top: "58%", ["--d" as string]: "15s", ["--delay" as string]: "3.2s", ["--dx" as string]: "-12px", ["--dy" as string]: "-160px", ["--o" as string]: "0.5" },
  { left: "28%", top: "78%", ["--d" as string]: "11s", ["--delay" as string]: "0.6s", ["--dx" as string]: "14px", ["--dy" as string]: "-110px", ["--o" as string]: "0.4" },
  { left: "58%", top: "40%", ["--d" as string]: "16s", ["--delay" as string]: "2.6s", ["--dx" as string]: "-16px", ["--dy" as string]: "-140px", ["--o" as string]: "0.35" },
];

export function AuthBrandPanel({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";

  return (
    <section className="relative isolate flex h-[42vh] min-h-[18rem] flex-col justify-between overflow-hidden p-8 text-[var(--sand-50)] lg:h-auto lg:min-h-screen lg:p-12">
      <style>{`
        @keyframes auth-drift {
          0% { transform: translate(0,0); opacity: 0; }
          15%, 85% { opacity: var(--o, 0.45); }
          100% { transform: translate(var(--dx, 14px), var(--dy, -130px)); opacity: 0; }
        }
        .auth-particle { animation: auth-drift var(--d, 13s) linear infinite; animation-delay: var(--delay, 0s); }
        @media (prefers-reduced-motion: reduce) { .auth-particle { animation: none; opacity: 0; } }
      `}</style>

      {/* Gradient mesh */}
      <div
        aria-hidden
        className="absolute inset-0 -z-30"
        style={{ background: "linear-gradient(150deg, #14372a 0%, #0d261d 100%)" }}
      />
      {/* Soft light blooms */}
      <div aria-hidden className="absolute -left-24 top-1/3 -z-20 size-96 rounded-full bg-[var(--champagne)]/15 blur-3xl" />
      <div aria-hidden className="absolute -right-24 -top-24 -z-20 size-96 rounded-full bg-white/10 blur-3xl" />
      <div aria-hidden className="absolute -bottom-32 left-1/4 -z-20 size-96 rounded-full bg-[var(--pine-400)]/20 blur-3xl" />

      {/* Faint perfume silhouette (~5%) */}
      <PerfumeSilhouette className="pointer-events-none absolute -right-10 top-1/2 -z-10 h-[115%] w-auto -translate-y-1/2 text-white opacity-[0.05]" />

      {/* Glass overlay */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-white/[0.015]" />

      {/* Drifting particles */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {PARTICLES.map((style, i) => (
          <span
            key={i}
            className="auth-particle absolute size-1.5 rounded-full bg-[var(--champagne)]"
            style={style}
          />
        ))}
      </div>

      {/* Content */}
      <Link
        href={pageRoutes.HOME}
        className="font-display text-xl font-semibold tracking-tight transition-opacity hover:opacity-80"
      >
        TOLIVERA
      </Link>

      <div>
        <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] ring-1 ring-white/25 backdrop-blur">
          <span className="size-1.5 rounded-full bg-[var(--champagne)]" />
          Botanical luxury
        </span>
        <h2 className="mt-4 font-display text-3xl leading-tight tracking-tight lg:text-[2.6rem]">
          {isRegister
            ? "Begin your fragrance journey."
            : "Welcome back to Tolivera."}
        </h2>
        <p className="mt-3 hidden max-w-sm text-white/75 sm:block">
          {isRegister
            ? "Join a house of botanical compositions, crafted to be remembered."
            : "Continue your fragrance journey, composed with restraint."}
        </p>
        <FloatingFragranceNotes className="mt-6 hidden lg:flex" />
      </div>

      <p className="hidden font-display text-lg leading-snug text-white/80 lg:block">
        Crafted to linger.
        <br />
        Designed to be remembered.
      </p>
    </section>
  );
}

/** Minimal perfume-bottle silhouette used as a near-invisible backdrop. */
function PerfumeSilhouette({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 96"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="25" y="6" width="14" height="11" rx="2" />
      <path d="M27 17h10v6H27z" />
      <path d="M27 23c-7 2-12 8.5-12 17v40a9 9 0 0 0 9 9h16a9 9 0 0 0 9-9V40c0-8.5-5-15-12-17" />
      <path d="M21 50h22" strokeOpacity="0.6" />
    </svg>
  );
}
