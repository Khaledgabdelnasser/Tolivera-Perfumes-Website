import Link from "next/link";
import Image from "next/image";
import { Pencil } from "lucide-react";

/**
 * Premium account welcome hero — dark forest gradient, ambient glow, glass
 * overlay, and a fragrance bottle fading in from the right. Presentational
 * (receives the member's details as props).
 */
export function AccountHero({
  name,
  email,
  memberSince,
}: {
  name?: string | null;
  email?: string | null;
  memberSince?: number | null;
}) {
  return (
    <section className="relative isolate flex min-h-[220px] flex-col justify-center overflow-hidden rounded-3xl p-7 text-[var(--sand-50)] sm:p-10">
      {/* Gradient mesh */}
      <div
        aria-hidden
        className="absolute inset-0 -z-30"
        style={{ background: "linear-gradient(135deg, #14372a 0%, #0d261d 100%)" }}
      />
      {/* Bottle image, fading into the gradient */}
      <div aria-hidden className="absolute inset-y-0 right-0 -z-20 hidden w-1/2 sm:block">
        <Image
          src="https://images.pexels.com/photos/1961791/pexels-photo-1961791.jpeg?auto=compress&cs=tinysrgb&w=900"
          alt=""
          fill
          sizes="50vw"
          className="object-cover opacity-70"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, #14372a 0%, rgba(20,55,42,0.6) 35%, rgba(20,55,42,0) 100%)",
          }}
        />
      </div>
      {/* Ambient glow + glass */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-20 top-1/2 -z-10 size-72 -translate-y-1/2 rounded-full bg-[var(--champagne)]/15 blur-3xl"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-white/[0.015]" />

      <div className="relative max-w-md">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--champagne)]">
          Welcome back
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold leading-[1.05] tracking-tight sm:text-4xl lg:text-5xl">
          {name ?? "Welcome"}
        </h1>
        <p className="mt-3 text-sm text-white/75">
          {email}
          {memberSince ? <span className="text-white/50"> · Member since {memberSince}</span> : null}
        </p>
        <Link
          href="#details"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-white/10 px-5 text-sm font-medium text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Pencil className="size-3.5" />
          Edit profile
        </Link>
      </div>
    </section>
  );
}
