"use client";

import { usePathname, useRouter } from "next/navigation";

export type ParamUpdates = Record<string, string | number | null | undefined>;

/**
 * Returns a function that merges `updates` onto the current shop query params
 * and navigates. `current` is the server-resolved param subset (passed as a
 * prop) so we avoid `useSearchParams` and its Suspense requirement.
 *
 * Any filter/sort change resets pagination to page 1; pagination itself opts
 * out with `{ resetPage: false }`.
 */
export function useUpdateParams(current: Record<string, string | undefined>) {
  const router = useRouter();
  const pathname = usePathname();

  return (updates: ParamUpdates, opts?: { resetPage?: boolean }) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(current)) {
      if (value) params.set(key, value);
    }
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === undefined || value === "") {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    }
    if (opts?.resetPage !== false) params.delete("page");

    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };
}
