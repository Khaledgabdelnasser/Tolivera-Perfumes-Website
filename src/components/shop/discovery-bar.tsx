"use client";

import { cn } from "@/lib/utils";
import type { Category } from "@/lib/types";
import { useUpdateParams } from "./use-update-params";

/**
 * Horizontal "discovery" chip bar — the premium replacement for a category
 * dropdown. Driven by the store's real categories (the API has no scent-family
 * taxonomy); selecting a chip filters the grid instantly via the URL. Scrolls
 * horizontally on mobile; meant to live inside a sticky container.
 */
export function DiscoveryBar({
  categories,
  current,
}: {
  categories: Category[];
  current: Record<string, string | undefined>;
}) {
  const update = useUpdateParams(current);
  const active = current.category;

  if (categories.length === 0) return null;

  return (
    <div
      className="-mx-4 flex gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
      style={{ scrollbarWidth: "none" }}
      role="group"
      aria-label="Filter by collection"
    >
      <Chip active={!active} onClick={() => update({ category: null, sub: null })}>
        All
      </Chip>
      {categories.map((cat) => (
        <Chip
          key={cat.id}
          active={active === cat.id}
          onClick={() => update({ category: cat.id, sub: null })}
        >
          {cat.name}
        </Chip>
      ))}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        active
          ? "bg-accent text-accent-foreground"
          : "border border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}
