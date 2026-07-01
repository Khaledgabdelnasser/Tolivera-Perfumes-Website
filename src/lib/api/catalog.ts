import "server-only";

import { serverSideFetch } from "@/lib/actions/server-actions";
import type { Banner, Brand, Category, Product } from "@/lib/types";

/**
 * Server-side catalog data access. Thin, typed wrappers over the public
 * (no-auth) catalog endpoints with sensible ISR revalidation. Because none of
 * these pass `isAddAuthHeaders`, they never read cookies — so pages that use
 * them stay statically renderable.
 *
 * Every function returns an explicit result so callers can distinguish the
 * three cases: an error (`error` set), no data (empty `data`), and data.
 */

const HOUR = 3600;

// A product counts as a "new arrival" for this many days after creation. Derived
// here (server-side data layer) rather than in render, so the "New" badge never
// calls the clock during a component's render.
const NEW_FOR_DAYS = 30;
const DAY_MS = 86_400_000;

function markNew(product: Product): Product {
  if (!product.created_at) return product;
  const isNew =
    Date.now() - new Date(product.created_at).getTime() < NEW_FOR_DAYS * DAY_MS;
  return isNew ? { ...product, isNew } : product;
}

/** A non-paginated collection (categories, banners). */
export interface CollectionResult<T> {
  data: T[];
  error: string | null;
}

/** A paginated list. Pagination flags come from the API envelope when present. */
export interface ListResult<T> {
  data: T[];
  total: number | null;
  hasNext: boolean | null;
  hasPrev: boolean | null;
  error: string | null;
}

/** A single item (product detail). */
export interface ItemResult<T> {
  data: T | null;
  error: string | null;
}

type FetchOutcome = {
  error?: { error?: { message?: string } } | null;
  message?: string;
};

/** Map a serverSideFetch outcome to a human error string, or null on success. */
export function toError(res: FetchOutcome): string | null {
  if (!res.error) return null;
  return (
    res.error.error?.message ??
    res.message ??
    "Couldn't load data. Please try again."
  );
}

/**
 * Normalize a paginated body. Accepts the API's `{ count, next, previous,
 * results }` envelope, a `{ data, meta }` envelope, or a bare array.
 */
export function extractList<T>(body: unknown): {
  items: T[];
  total: number | null;
  hasNext: boolean | null;
  hasPrev: boolean | null;
} {
  if (Array.isArray(body)) {
    return { items: body as T[], total: body.length, hasNext: null, hasPrev: null };
  }
  if (body && typeof body === "object") {
    const env = body as {
      count?: number;
      total?: number;
      next?: unknown;
      previous?: unknown;
      results?: unknown;
      data?: unknown;
    };
    const items = (
      Array.isArray(env.results)
        ? env.results
        : Array.isArray(env.data)
          ? env.data
          : []
    ) as T[];
    const total =
      typeof env.count === "number"
        ? env.count
        : typeof env.total === "number"
          ? env.total
          : null;
    const hasNext = "next" in env ? env.next != null && env.next !== false : null;
    const hasPrev =
      "previous" in env ? env.previous != null && env.previous !== false : null;
    return { items, total, hasNext, hasPrev };
  }
  return { items: [], total: null, hasNext: null, hasPrev: null };
}

export async function getCategories(): Promise<CollectionResult<Category>> {
  const res = await serverSideFetch<Category[]>({
    end_Point: "/categories",
    method: "GET",
    extraMethod: { next: { revalidate: HOUR } },
  });
  return { data: res.data ?? [], error: toError(res) };
}

export async function getBrands(): Promise<CollectionResult<Brand>> {
  const res = await serverSideFetch<Brand[]>({
    end_Point: "/brands",
    method: "GET",
    extraMethod: { next: { revalidate: HOUR } },
  });
  return { data: res.data ?? [], error: toError(res) };
}

export async function getBanners(
  placement?: Banner["placement"]
): Promise<CollectionResult<Banner>> {
  const qs = placement ? `?placement=${placement}` : "";
  const res = await serverSideFetch<Banner[]>({
    end_Point: `/banners${qs}`,
    method: "GET",
    extraMethod: { next: { revalidate: 600 } },
  });
  return { data: res.data ?? [], error: toError(res) };
}

export interface ProductQuery {
  search?: string;
  category_id?: string;
  sub_category_id?: string;
  brand_id?: string;
  min_price?: number;
  max_price?: number;
  sort?: string;
  page?: number;
  limit?: number;
}

function toQueryString(params: ProductQuery): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      sp.set(key, String(value));
    }
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}

export async function getProducts(
  params: ProductQuery = {}
): Promise<ListResult<Product>> {
  const res = await serverSideFetch<unknown>({
    end_Point: `/products${toQueryString(params)}`,
    method: "GET",
    extraMethod: { next: { revalidate: 60 } },
  });
  const { items, total, hasNext, hasPrev } = extractList<Product>(res.data);
  return { data: items.map(markNew), total, hasNext, hasPrev, error: toError(res) };
}

export async function getProduct(
  idOrSlug: string
): Promise<ItemResult<Product>> {
  const res = await serverSideFetch<Product>({
    end_Point: `/products/${idOrSlug}`,
    method: "GET",
    extraMethod: { next: { revalidate: 300 } },
  });
  return { data: res.data ? markNew(res.data) : null, error: toError(res) };
}
