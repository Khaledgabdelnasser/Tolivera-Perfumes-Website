import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

/** Star rating from the API's denormalized `rating_avg` / `rating_count`. */
export function Rating({
  value,
  count,
  showCount = true,
  className,
}: {
  value: number;
  count?: number;
  showCount?: boolean;
  className?: string;
}) {
  const rounded = Math.round(value ?? 0);
  return (
    <span
      className={cn("inline-flex items-center gap-1", className)}
      aria-label={`Rated ${value ?? 0} out of 5`}
    >
      <span className="flex">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={cn(
              "size-3.5",
              i < rounded
                ? "fill-accent text-accent"
                : "fill-transparent text-muted-foreground/40"
            )}
          />
        ))}
      </span>
      {showCount && typeof count === "number" && (
        <span className="text-xs text-muted-foreground">({count})</span>
      )}
    </span>
  );
}
