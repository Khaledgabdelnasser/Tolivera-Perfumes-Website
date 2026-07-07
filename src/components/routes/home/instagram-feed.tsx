import { SafeImage } from "@/components/shared/safe-image";
import { InstagramIcon } from "@/components/icons/social-icons";

/** "Follow us on Instagram" grid. Uses product imagery when available. */
export function InstagramFeed({ images = [] }: { images?: string[] }) {
  const tiles = Array.from({ length: 4 }, (_, index) => images[index] ?? null);

  return (
    <div>
      <h2 className="font-serif text-2xl font-semibold uppercase tracking-wide text-foreground md:text-3xl">
        Follow us on Instagram
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">@tolivera_perfumes</p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map((src, index) => (
          <a
            // eslint-disable-next-line react/no-array-index-key -- fixed decorative grid
            key={index}
            href="#"
            className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-card"
            aria-label="View on Instagram"
          >
            {src ? (
              <SafeImage
                src={src}
                alt="Instagram post"
                wrapperClassName="h-full w-full"
                className="transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-accent to-secondary">
                <InstagramIcon className="size-6 text-primary/30" />
              </div>
            )}
            <span className="absolute inset-0 grid place-items-center bg-primary/0 text-primary-foreground opacity-0 transition-all duration-300 group-hover:bg-primary/40 group-hover:opacity-100">
              <InstagramIcon className="size-6" />
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
