import Link from "next/link";
import { shopPath } from "@/constants";
import { initials } from "@/lib/helpers";
import { SafeImage } from "@/components/shared/safe-image";
import { pluralize } from "@/lib/helpers";
import type { Brand } from "@/lib/types";

/** "Shop by Brand" strip — logo/monogram tiles linking into the shop. */
export function Brands({ brands }: { brands: Brand[] }) {
  if (brands.length === 0) return null;

  return (
    <section className="container py-16">
      <div className="mb-8 flex items-center gap-4 sm:gap-6">
        <h2 className="shrink-0 font-serif text-xl font-semibold uppercase tracking-wide text-foreground md:text-2xl">
          Shop by Brand
        </h2>
        <div className="hidden h-px flex-1 bg-border sm:block" />
        <Link
          href={shopPath()}
          className="label-caps shrink-0 whitespace-nowrap text-muted-foreground transition-colors hover:text-primary"
        >
          View all
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {brands.map((brand) => (
          <Link
            key={brand.id}
            href={shopPath({ search: brand.name })}
            className="group flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-6 text-center transition-shadow hover:shadow-[0_16px_40px_-28px_rgba(20,55,40,0.5)]"
          >
            {brand.logo ? (
              <SafeImage
                src={brand.logo}
                alt={brand.name}
                fit="contain"
                wrapperClassName="h-12 w-full bg-transparent"
              />
            ) : (
              <span className="grid size-12 place-items-center rounded-full bg-accent font-serif text-lg font-semibold text-primary transition-transform group-hover:scale-105">
                {initials(brand.name)}
              </span>
            )}
            <span className="font-serif text-sm font-semibold text-foreground">
              {brand.name}
            </span>
            {brand.products_count != null && brand.products_count > 0 && (
              <span className="text-xs text-muted-foreground">
                {pluralize(brand.products_count, "scent")}
              </span>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
