import Link from "next/link";
import Image from "next/image";

import { pageRoutes } from "@/constants";
import { Reveal } from "@/components/shared/reveal";

/** Instagram glyph (lucide's brand icons are deprecated, so inline a small SVG). */
function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

/**
 * Lifestyle / social proof gallery (PRD §8). A grid of product + lifestyle
 * photography with an Instagram-style hover overlay — builds trust and gives
 * the eye a softer, editorial moment between the product sections.
 *
 * Replace these curated images and the handle/URL below with the brand's real
 * social content when available.
 */

const HANDLE = "@tolivera";
const INSTAGRAM_URL = "https://instagram.com/tolivera";

const SHOTS: { src: string; alt: string }[] = [
  {
    src: "https://images.pexels.com/photos/3059609/pexels-photo-3059609.jpeg?auto=compress&cs=tinysrgb&w=800",
    alt: "Perfume bottle on a draped neutral backdrop",
  },
  {
    src: "https://images.pexels.com/photos/965989/pexels-photo-965989.jpeg?auto=compress&cs=tinysrgb&w=800",
    alt: "Amber fragrance bottle in soft daylight",
  },
  {
    src: "https://images.pexels.com/photos/1190829/pexels-photo-1190829.jpeg?auto=compress&cs=tinysrgb&w=800",
    alt: "Minimalist perfume flatlay",
  },
  {
    src: "https://images.pexels.com/photos/4110343/pexels-photo-4110343.jpeg?auto=compress&cs=tinysrgb&w=800",
    alt: "Fragrance styled with dried botanicals",
  },
  {
    src: "https://images.pexels.com/photos/264870/pexels-photo-264870.jpeg?auto=compress&cs=tinysrgb&w=800",
    alt: "Glass perfume bottle close-up",
  },
  {
    src: "https://images.pexels.com/photos/1961791/pexels-photo-1961791.jpeg?auto=compress&cs=tinysrgb&w=800",
    alt: "Golden eau de parfum on a marble surface",
  },
];

export function LifestyleGallery() {
  return (
    <section className="container py-16 sm:py-24">
      <div className="mb-8 flex flex-col items-center gap-3 text-center">
        <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-accent" />
          From the community
        </p>
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Tolivera, worn in the wild
        </h2>
        <Link
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary transition hover:opacity-80"
        >
          <InstagramIcon className="size-4" />
          Follow {HANDLE}
        </Link>
      </div>

      <Reveal className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
        {SHOTS.map((shot) => (
          <Link
            key={shot.src}
            href={pageRoutes.SHOP}
            className="group relative aspect-square overflow-hidden rounded-xl bg-secondary"
          >
            <Image
              src={shot.src}
              alt={shot.alt}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
              className="object-cover transition duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-[var(--pine-900)]/0 opacity-0 transition duration-300 group-hover:bg-[var(--pine-900)]/45 group-hover:opacity-100">
              <InstagramIcon className="size-6 text-white" />
            </div>
          </Link>
        ))}
      </Reveal>
    </section>
  );
}
