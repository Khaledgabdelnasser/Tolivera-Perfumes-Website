import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { shopPath } from "@/constants";
import { cn } from "@/lib/utils";

interface ShopPaginationProps {
  total: number;
  page: number;
  limit: number;
  /** Current query params to preserve across pages. */
  params: Record<string, string | number | undefined>;
}

const baseCell =
  "inline-flex h-10 min-w-10 items-center justify-center rounded-md px-3 text-sm font-medium transition-colors";

/** Compact page window with ellipses, e.g. 1 … 4 5 6 … 12. */
function buildPages(current: number, total: number): (number | "ellipsis")[] {
  const wanted = new Set([1, total, current, current - 1, current + 1]);
  const shown = [...wanted]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);

  const result: (number | "ellipsis")[] = [];
  let previous = 0;
  for (const page of shown) {
    if (page - previous > 1) result.push("ellipsis");
    result.push(page);
    previous = page;
  }
  return result;
}

export function ShopPagination({ total, page, limit, params }: ShopPaginationProps) {
  const totalPages = Math.ceil(total / limit);
  if (totalPages <= 1) return null;

  const pages = buildPages(page, totalPages);

  return (
    <nav
      className="mt-12 flex items-center justify-center gap-2"
      aria-label="Pagination"
    >
      {page > 1 && (
        <Link
          href={shopPath({ ...params, page: page - 1 })}
          className={cn(baseCell, "border border-border hover:bg-muted")}
          aria-label="Previous page"
          scroll={false}
        >
          <ChevronLeft className="size-4" />
        </Link>
      )}

      {pages.map((entry, index) =>
        entry === "ellipsis" ? (
          <span
            key={`ellipsis-${index}`}
            className={cn(baseCell, "text-muted-foreground")}
          >
            …
          </span>
        ) : entry === page ? (
          <span
            key={entry}
            aria-current="page"
            className={cn(baseCell, "bg-primary text-primary-foreground")}
          >
            {entry}
          </span>
        ) : (
          <Link
            key={entry}
            href={shopPath({ ...params, page: entry })}
            className={cn(baseCell, "border border-border hover:bg-muted")}
            scroll={false}
          >
            {entry}
          </Link>
        ),
      )}

      {page < totalPages && (
        <Link
          href={shopPath({ ...params, page: page + 1 })}
          className={cn(baseCell, "border border-border hover:bg-muted")}
          aria-label="Next page"
          scroll={false}
        >
          <ChevronRight className="size-4" />
        </Link>
      )}
    </nav>
  );
}
