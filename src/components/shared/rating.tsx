import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { pluralize } from "@/lib/helpers";

interface RatingProps {
  /** Average rating, 0–5. */
  value: number;
  count?: number;
  /** Star size in px. */
  size?: number;
  /** "(128)" vs "128 reviews". */
  countStyle?: "parenthetical" | "labelled" | "none";
  className?: string;
}

/** Read-only 5-star rating display. */
export function Rating({
  value,
  count,
  size = 14,
  countStyle = "parenthetical",
  className,
}: RatingProps) {
  const rounded = Math.round(value);
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span className="flex items-center gap-0.5 text-gold" aria-hidden>
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            style={{ width: size, height: size }}
            strokeWidth={1.5}
            className={cn(
              index < rounded
                ? "fill-current"
                : "fill-transparent text-muted-foreground/40",
            )}
          />
        ))}
      </span>
      {countStyle !== "none" && count != null && (
        <span className="text-xs text-muted-foreground">
          {countStyle === "parenthetical" ? `(${count})` : pluralize(count, "review")}
        </span>
      )}
    </span>
  );
}
