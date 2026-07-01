import "server-only";

import { serverSideFetch } from "@/lib/actions/server-actions";
import { extractList, toError, type ListResult } from "@/lib/api/catalog";
import type { Review } from "@/lib/types";

/** Public, paginated product reviews (newest first). */
export async function getProductReviews(
  productId: string,
  page = 1
): Promise<ListResult<Review>> {
  const res = await serverSideFetch<unknown>({
    end_Point: `/products/${productId}/reviews?page=${page}`,
    method: "GET",
    extraMethod: { next: { revalidate: 60 } },
  });
  const { items, total, hasNext, hasPrev } = extractList<Review>(res.data);
  return { data: items, total, hasNext, hasPrev, error: toError(res) };
}
