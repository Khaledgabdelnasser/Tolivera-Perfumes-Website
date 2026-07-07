// Server-only catalog data access for Server Components (home, shop, product).
// Public, cacheable reads via Next's fetch cache (ISR). Each function returns a
// safe default on failure so a backend blip renders an empty section, not a 500.
import "server-only";

import { serverSideFetch } from "@/lib/actions/server-actions";
import type {
  Banner,
  BannerPlacement,
  Brand,
  Category,
  Paginated,
  Product,
  ProductSort,
  Review,
} from "@/lib/types";

const EMPTY_PAGE = <T>(): Paginated<T> => ({
  count: 0,
  next: null,
  previous: null,
  results: [],
});

export type ProductQuery = {
  search?: string;
  category_id?: string;
  sub_category_id?: string;
  brand_id?: string;
  min_price?: number;
  max_price?: number;
  sort?: ProductSort;
  page?: number;
  limit?: number;
};

function toQueryString(params: Record<string, unknown>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "" && value !== null) {
      search.set(key, String(value));
    }
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

/** Paginated product list. See `ProductSort` for the sort options. */
export async function getProducts(query: ProductQuery = {}): Promise<Paginated<Product>> {
  const res = await serverSideFetch<Paginated<Product>>({
    end_Point: `/products${toQueryString(query)}`,
    method: "GET",
    extraMethod: { next: { revalidate: 120, tags: ["products"] } },
  });
  return res.data ?? EMPTY_PAGE<Product>();
}

/** Convenience: just the product array for a given sort (best sellers, new arrivals…). */
export async function getProductList(query: ProductQuery = {}): Promise<Product[]> {
  return (await getProducts(query)).results;
}

/** One product by slug or id. `null` when not found/inactive. */
export async function getProduct(slugOrId: string): Promise<Product | null> {
  const res = await serverSideFetch<Product>({
    end_Point: `/products/${encodeURIComponent(slugOrId)}`,
    method: "GET",
    extraMethod: { next: { revalidate: 120, tags: ["products", `product:${slugOrId}`] } },
  });
  return res.data ?? null;
}

/** Active categories with nested subcategories + product counts. */
export async function getCategories(): Promise<Category[]> {
  const res = await serverSideFetch<Category[]>({
    end_Point: "/categories",
    method: "GET",
    extraMethod: { next: { revalidate: 300, tags: ["categories"] } },
  });
  return res.data ?? [];
}

/** Active brands, ordered by name, with product counts. */
export async function getBrands(): Promise<Brand[]> {
  const res = await serverSideFetch<Brand[]>({
    end_Point: "/brands",
    method: "GET",
    extraMethod: { next: { revalidate: 300, tags: ["brands"] } },
  });
  return res.data ?? [];
}

/** Active banners, optionally for a single placement (HERO / PROMO / SIDEBAR). */
export async function getBanners(placement?: BannerPlacement): Promise<Banner[]> {
  const res = await serverSideFetch<Banner[]>({
    end_Point: `/banners${placement ? `?placement=${placement}` : ""}`,
    method: "GET",
    extraMethod: { next: { revalidate: 300, tags: ["banners"] } },
  });
  return res.data ?? [];
}

/** First banner for a placement, or `null`. */
export async function getBanner(placement: BannerPlacement): Promise<Banner | null> {
  const banners = await getBanners(placement);
  return banners[0] ?? null;
}

/** Paginated reviews for a product, newest first. */
export async function getProductReviews(
  productId: string,
  page = 1,
  limit = 10,
): Promise<Paginated<Review>> {
  const res = await serverSideFetch<Paginated<Review>>({
    end_Point: `/products/${productId}/reviews${toQueryString({ page, limit })}`,
    method: "GET",
    extraMethod: { next: { revalidate: 60, tags: [`reviews:${productId}`] } },
  });
  return res.data ?? EMPTY_PAGE<Review>();
}
