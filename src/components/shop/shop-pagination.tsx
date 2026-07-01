"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { useUpdateParams } from "./use-update-params";

interface ShopPaginationProps {
  current: Record<string, string | undefined>;
  page: number;
  /** Total page count for display, when derivable from the API total. */
  totalPages?: number;
  hasPrev: boolean;
  hasNext: boolean;
}

export function ShopPagination({
  current,
  page,
  totalPages,
  hasPrev,
  hasNext,
}: ShopPaginationProps) {
  const update = useUpdateParams(current);

  if (!hasPrev && !hasNext) return null;

  const go = (p: number) => update({ page: p }, { resetPage: false });

  return (
    <div className="mt-12 flex items-center justify-center gap-4">
      <PagerButton disabled={!hasPrev} onClick={() => go(page - 1)}>
        <ChevronLeft className="size-4" /> Prev
      </PagerButton>
      <span className="text-sm text-muted-foreground">
        Page {page}
        {typeof totalPages === "number" ? ` of ${totalPages}` : ""}
      </span>
      <PagerButton disabled={!hasNext} onClick={() => go(page + 1)}>
        Next <ChevronRight className="size-4" />
      </PagerButton>
    </div>
  );
}

function PagerButton({
  disabled,
  onClick,
  children,
}: {
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex h-9 items-center gap-1 rounded-md border border-border px-4 text-sm font-medium transition",
        disabled
          ? "cursor-not-allowed opacity-40"
          : "hover:bg-secondary"
      )}
    >
      {children}
    </button>
  );
}
