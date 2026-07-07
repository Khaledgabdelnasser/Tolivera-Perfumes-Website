import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORY_SHOWCASE, DEMO_IMAGES } from "@/constants";
import { SafeImage } from "@/components/shared/safe-image";

const IMAGES = [
  DEMO_IMAGES.categories.men,
  DEMO_IMAGES.categories.women,
  DEMO_IMAGES.categories.luxury,
];

/** Men / Women / Luxury tiles — text on the left, a bottle image on the right. */
export function CategoryShowcase() {
  return (
    <section className="container py-16">
      <div className="grid gap-6 md:grid-cols-3">
        {CATEGORY_SHOWCASE.map((tile, index) => (
          <Link
            key={tile.slug}
            href={tile.href}
            className="group flex min-h-44 items-stretch overflow-hidden rounded-2xl border border-border bg-secondary transition-shadow hover:shadow-[0_24px_60px_-40px_rgba(20,55,40,0.5)]"
          >
            <div className="flex flex-1 flex-col justify-center p-6">
              <h3 className="font-serif text-2xl font-semibold uppercase tracking-wide text-foreground">
                {tile.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">{tile.description}</p>
              <span className="label-caps mt-5 inline-flex items-center gap-1.5 text-primary">
                Explore
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
            <SafeImage
              src={IMAGES[index]}
              alt={`${tile.title} fragrance`}
              wrapperClassName="w-28 shrink-0 self-stretch sm:w-32"
              className="object-bottom transition-transform duration-500 group-hover:scale-105"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
