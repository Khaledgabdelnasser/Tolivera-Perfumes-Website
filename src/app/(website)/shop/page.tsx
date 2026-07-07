import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { getCategories, getProducts } from "@/lib/api/catalog.server";
import { ProductCard } from "@/components/shared/product-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  ShopActiveFilters,
  ShopFilters,
  ShopFiltersSheet,
  ShopPagination,
  ShopToolbar,
  type ShopView,
} from "@/components/routes/shop";
import {
  DEMO_PRODUCTS,
  FALLBACK_CATEGORIES,
  PRICE_BOUNDS,
  SHOP_FACETS,
  pageRoutes,
  shopPath,
  type FilterOption,
} from "@/constants";
import { cn } from "@/lib/utils";
import type { ProductSort } from "@/lib/types";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse the full TOLIVERA collection of luxury fragrances.",
};

const PAGE_SIZE = 12;
const VALID_SORTS: ProductSort[] = [
  "new_arrivals",
  "recommended",
  "best_sellers",
  "you_may_like",
  "price_asc",
  "price_desc",
];

interface ShopPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const search = first(params.search)?.trim() || undefined;
  const categorySlug = first(params.category) || undefined;
  const rawSort = first(params.sort) as ProductSort | undefined;
  const sort = rawSort && VALID_SORTS.includes(rawSort) ? rawSort : "best_sellers";
  const page = Math.max(1, Number(first(params.page)) || 1);
  const view: ShopView = first(params.view) === "list" ? "list" : "grid";
  const inStock = first(params.in_stock) === "1";
  const min = Number(first(params.min)) || PRICE_BOUNDS.min;
  const max = Number(first(params.max)) || PRICE_BOUNDS.max;

  // Resolve the category slug (from nav links / sidebar) to an id the API filters on.
  const categories = await getCategories();
  const matchedCategory = categorySlug
    ? categories.find((category) => category.slug === categorySlug)
    : undefined;

  const data = await getProducts({
    search,
    sort,
    page,
    limit: PAGE_SIZE,
    category_id: matchedCategory?.id,
    min_price: min > PRICE_BOUNDS.min ? min * 100 : undefined,
    max_price: max < PRICE_BOUNDS.max ? max * 100 : undefined,
  });

  // Showroom fallback: when the catalog is empty and the shopper isn't running a
  // real search, render the branded demo products so the page looks like the
  // design instead of an empty grid.
  const useDemo = data.count === 0 && !search;
  let products = useDemo ? DEMO_PRODUCTS : data.results;
  if (inStock) products = products.filter((product) => product.quantity > 0);
  const total = useDemo ? products.length : data.count;

  // Sidebar categories: real catalog first, static fallback so the design still shows.
  const categoryOptions: FilterOption[] = categories.length
    ? categories.map((category) => ({
        value: category.slug,
        label: category.name,
        count: category._count?.products,
      }))
    : FALLBACK_CATEGORIES;

  const heading =
    matchedCategory?.name ??
    (categorySlug
      ? categorySlug.replace(/-/g, " ")
      : search
        ? `Results for “${search}”`
        : "All Fragrances");

  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  // Count of active facets for the mobile "Filters (n)" badge.
  const facetCount = SHOP_FACETS.reduce(
    (sum, facet) =>
      sum + (first(params[facet.key])?.split(",").filter(Boolean).length ?? 0),
    0,
  );
  const activeCount =
    facetCount +
    (categorySlug ? 1 : 0) +
    (inStock ? 1 : 0) +
    (min > PRICE_BOUNDS.min || max < PRICE_BOUNDS.max ? 1 : 0);

  // Preserve every active param across pagination links.
  const preserved: Record<string, string | number | undefined> = {};
  for (const [key, value] of Object.entries(params)) {
    if (key === "page") continue;
    const single = first(value);
    if (single) preserved[key] = single;
  }

  return (
    <div className="container py-8">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={pageRoutes.HOME}>Home</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="capitalize">
              {categorySlug ? heading : "Shop"}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="mt-6 gap-10 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)]">
        <ShopFilters categories={categoryOptions} />

        <div>
          <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-serif text-3xl font-semibold uppercase tracking-tight text-foreground md:text-4xl">
                {heading}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {total === 0
                  ? "No results"
                  : `Showing ${from}–${to} of ${total} results`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <ShopFiltersSheet
                categories={categoryOptions}
                activeCount={activeCount}
              />
              <ShopToolbar sort={sort} view={view} />
            </div>
          </div>

          <div className="mt-5">
            <ShopActiveFilters categories={categoryOptions} />
          </div>

          {products.length > 0 ? (
            <>
              <div
                className={cn(
                  "mt-6",
                  view === "list"
                    ? "flex flex-col gap-4"
                    : "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3",
                )}
              >
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    layout={view === "list" ? "row" : "grid"}
                  />
                ))}
              </div>

              <ShopPagination
                total={total}
                page={page}
                limit={PAGE_SIZE}
                params={preserved}
              />
            </>
          ) : (
            <EmptyState
              icon={SearchX}
              title="No fragrances found"
              description="Try adjusting your filters or explore the full collection."
              className="mt-10"
              action={
                <Button asChild className="label-caps">
                  <Link href={shopPath()}>View all fragrances</Link>
                </Button>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
