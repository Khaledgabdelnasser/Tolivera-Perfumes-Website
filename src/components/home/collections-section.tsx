import type { Category } from "@/lib/types";
import { pageRoutes } from "@/constants";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeader } from "@/components/commerce/section-header";
import { CategoryCard } from "@/components/commerce/category-card";

/**
 * Explore by Collection — a dense, editorial grid of collection cards that
 * mirrors the Featured Brands section's header, radius, hover language, and
 * scroll-in so the two homepage sections read as a set.
 *
 * Layout: a native snap carousel on mobile (fixed-width cards) that becomes a
 * 2- then 4-column grid on larger screens. All motion is pure CSS, so this stays
 * a server component. Renders nothing when there are no categories.
 */
export function CollectionsSection({ categories }: { categories: Category[] }) {
  if (!categories.length) return null;

  // Up to two clean rows of four on desktop.
  const shown = categories.slice(0, 8);

  return (
    <section className="container py-16 sm:py-24">
      <Reveal>
        <SectionHeader
          eyebrow="Curated collections"
          title="Explore by Collection"
          href={pageRoutes.SHOP}
          linkLabel="View all"
        />

        {/* Mobile: horizontal snap carousel. sm+: equal-height grid. */}
        <div
          className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden"
          style={{ scrollbarWidth: "none" }}
        >
          {shown.map((category) => (
            <div
              key={category.id}
              className="w-[260px] shrink-0 snap-start sm:w-auto"
            >
              <CategoryCard category={category} />
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
