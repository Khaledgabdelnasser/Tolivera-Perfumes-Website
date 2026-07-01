import type { Metadata } from "next";
import Link from "next/link";

import { getBrands, getCategories, getProducts } from "@/lib/api/catalog";
import { pageRoutes } from "@/constants";
import type { Brand, Category } from "@/lib/types";
import { Reveal } from "@/components/shared/reveal";
import { LuxuryProductCard } from "@/components/commerce/luxury-product-card";
import { CollectionHero } from "@/components/shop/collection-hero";
import { DiscoveryBar } from "@/components/shop/discovery-bar";
import { FilterDrawer } from "@/components/shop/filter-drawer";
import { SortTabs } from "@/components/shop/sort-tabs";
import { CollectionStory } from "@/components/shop/collection-story";
import { ShopPagination } from "@/components/shop/shop-pagination";

const SHOP_DESCRIPTION =
  "Explore the Tolivera collection — botanical compositions crafted in small batches, authentic and delivered across Egypt.";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const category = first(sp.category);
  const brand = first(sp.brand_id);
  const search = first(sp.search);

  // Category / brand are meaningful, content-distinct facets — they get a
  // self-referencing canonical (matching the sitemap). Volatile params (sort,
  // page, price, sub) collapse onto that facet so ranking signals stay pooled.
  let canonical = "/shop";
  if (category) canonical = `/shop?category=${category}`;
  else if (brand) canonical = `/shop?brand_id=${brand}`;

  return {
    title: "Shop Fragrances",
    description: SHOP_DESCRIPTION,
    alternates: { canonical },
    // Internal search results are thin and near-infinite — keep them out of the
    // index but let crawlers follow through to the products.
    robots: search ? { index: false, follow: true } : undefined,
    openGraph: {
      title: "Shop Fragrances · Tolivera Perfume",
      description: SHOP_DESCRIPTION,
      url: canonical,
    },
  };
}

const LIMIT = 12;
const HERO_FALLBACK =
  "https://images.pexels.com/photos/3059609/pexels-photo-3059609.jpeg?auto=compress&cs=tinysrgb&w=1200";

type SearchParams = Record<string, string | string[] | undefined>;

function first(value?: string | string[]): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function toInt(value?: string | string[]): number | undefined {
  const raw = first(value);
  const n = raw ? parseInt(raw, 10) : NaN;
  return Number.isFinite(n) ? n : undefined;
}

/** Editorial copy for the hero, derived from the active filter/sort state. */
function heroCopy(opts: {
  search?: string;
  brand?: Brand;
  category?: Category;
  sort: string;
}): { label: string; title: string; description: string } {
  const { search, brand, category, sort } = opts;
  if (search) {
    return {
      label: "Search",
      title: `“${search}”`,
      description:
        "Fragrances matching your search — refine by family, type or price to find the one that lingers.",
    };
  }
  if (brand) {
    return {
      label: "House",
      title: brand.name,
      description: `Every ${brand.name} fragrance we carry — explore the house's compositions, then refine by family, type or price.`,
    };
  }
  if (category) {
    return {
      label: "Collection",
      title: category.name,
      description:
        category.description ??
        "A curated edit of compositions, crafted in small batches and designed to live close to the skin.",
    };
  }
  if (sort === "best_sellers") {
    return {
      label: "Most loved",
      title: "Best Sellers",
      description:
        "The fragrances our community returns to — quietly confident, endlessly wearable.",
    };
  }
  if (sort === "new_arrivals") {
    return {
      label: "Just in",
      title: "New Arrivals",
      description:
        "Discover our latest compositions, crafted in small batches and designed to linger long after the moment passes.",
    };
  }
  return {
    label: "The collection",
    title: "All Fragrances",
    description:
      "Explore the full Tolivera atelier — botanical compositions built from considered notes and quiet contrasts.",
  };
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const category = first(sp.category);
  const sub = first(sp.sub);
  const brand = first(sp.brand_id);
  const search = first(sp.search);
  const sort = first(sp.sort) ?? "new_arrivals";
  const page = toInt(sp.page) ?? 1;
  const minPrice = toInt(sp.min_price);
  const maxPrice = toInt(sp.max_price);

  const [categoriesRes, brandsRes, res] = await Promise.all([
    getCategories(),
    getBrands(),
    getProducts({
      category_id: category,
      sub_category_id: sub,
      brand_id: brand,
      search,
      sort,
      page,
      limit: LIMIT,
      min_price: minPrice,
      max_price: maxPrice,
    }),
  ]);

  const categories = categoriesRes.data;
  const activeBrand = brandsRes.data.find((b) => b.id === brand);
  const products = res.data;
  const total = res.total;
  const totalPages = total != null ? Math.max(1, Math.ceil(total / LIMIT)) : undefined;
  const hasPrev = res.hasPrev ?? page > 1;
  const hasNext = res.hasNext ?? products.length === LIMIT;

  const activeCategory = categories.find((c) => c.id === category);
  const { label, title, description } = heroCopy({
    search,
    brand: activeBrand,
    category: activeCategory,
    sort,
  });
  const heroImage = activeBrand?.cover_image ?? activeCategory?.image ?? HERO_FALLBACK;
  const resultCount = typeof total === "number" ? total : products.length;
  const hasFilters = Boolean(
    category || sub || brand || search || minPrice || maxPrice
  );

  // Param subset the client controls reseed from (page handled separately).
  const current: Record<string, string | undefined> = {
    category,
    sub,
    brand_id: brand,
    search,
    sort,
    min_price: minPrice != null ? String(minPrice) : undefined,
    max_price: maxPrice != null ? String(maxPrice) : undefined,
  };

  // Split the grid so the story band can break the rhythm between rows.
  const firstChunk = products.slice(0, 8);
  const secondChunk = products.slice(8);
  const showStory = !search && products.length > 4;

  return (
    <>
      <CollectionHero
        label={label}
        title={title}
        description={description}
        categoryName={activeBrand?.name ?? activeCategory?.name ?? null}
        image={heroImage}
      />

      {/* Sticky discovery + controls */}
      <div className="sticky top-16 z-30 border-b border-border bg-[var(--ivory)]/85 backdrop-blur">
        <div className="container py-3">
          <DiscoveryBar categories={categories} current={current} />
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <FilterDrawer current={current} categories={categories} />
              <span className="hidden text-sm text-muted-foreground sm:inline">
                {typeof total === "number"
                  ? `${resultCount} ${resultCount === 1 ? "fragrance" : "fragrances"}`
                  : `${resultCount} shown`}
              </span>
            </div>
            <SortTabs current={current} />
          </div>
        </div>
      </div>

      <div id="collection" className="container scroll-mt-44 py-12 sm:py-16">
        {products.length === 0 ? (
          <EmptyState hasFilters={hasFilters} />
        ) : (
          <>
            <ProductGrid>
              {firstChunk.map((product) => (
                <LuxuryProductCard key={product.id} product={product} />
              ))}
            </ProductGrid>

            {showStory && <CollectionStory />}

            {secondChunk.length > 0 && (
              <ProductGrid>
                {secondChunk.map((product) => (
                  <LuxuryProductCard key={product.id} product={product} />
                ))}
              </ProductGrid>
            )}

            <ShopPagination
              current={current}
              page={page}
              totalPages={totalPages}
              hasPrev={hasPrev}
              hasNext={hasNext}
            />
          </>
        )}
      </div>
    </>
  );
}

function ProductGrid({ children }: { children: React.ReactNode }) {
  return (
    <Reveal className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-14 xl:grid-cols-4">
      {children}
    </Reveal>
  );
}

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border px-6 py-24 text-center">
      <p className="font-display text-2xl">No fragrances match</p>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        {hasFilters
          ? "Try removing a filter or widening your price range."
          : "Nothing here yet — please check back soon."}
      </p>
      {hasFilters && (
        <Link
          href={pageRoutes.SHOP}
          className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          Clear filters
        </Link>
      )}
    </div>
  );
}
