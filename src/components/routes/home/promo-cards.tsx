import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SafeImage } from "@/components/shared/safe-image";
import { DEMO_IMAGES, shopPath } from "@/constants";

const CARDS = [
  {
    title: "The Gift of Luxury",
    description: "Exclusive gift sets for every occasion.",
    cta: "Shop gift sets",
    href: shopPath({ category: "gift-sets" }),
    image: DEMO_IMAGES.gift,
  },
  {
    title: "Fragrance Finder",
    description: "Find your perfect scent in just a few steps.",
    cta: "Take the quiz",
    href: shopPath(),
    image: DEMO_IMAGES.finder,
  },
];

/** Gifting + fragrance-quiz feature cards — cream, with a text-link CTA and image. */
export function PromoCards() {
  return (
    <section className="container pb-4">
      <div className="grid gap-6 md:grid-cols-2">
        {CARDS.map((card) => (
          <div
            key={card.title}
            className="flex min-h-48 overflow-hidden rounded-2xl border border-border bg-secondary"
          >
            <div className="flex flex-1 flex-col justify-center p-8">
              <h3 className="font-serif text-2xl font-semibold uppercase tracking-wide text-foreground">
                {card.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">{card.description}</p>
              <Link
                href={card.href}
                className="label-caps mt-5 inline-flex items-center gap-1.5 text-foreground transition-colors hover:text-primary"
              >
                {card.cta}
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
            <SafeImage
              src={card.image}
              alt={card.title}
              wrapperClassName="w-32 shrink-0 sm:w-44"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
