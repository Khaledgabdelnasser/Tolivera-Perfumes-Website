import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/helpers";

const SIZES = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-xl",
  xl: "text-2xl",
} as const;

interface PriceProps {
  /** Effective (charged) price in minor units. */
  value: number;
  /** Regular "was" price in minor units — shown struck through when higher. */
  original?: number | null;
  currency?: string;
  size?: keyof typeof SIZES;
  className?: string;
}

/** Renders a price, with the original struck through when the product is on sale. */
export function Price({
  value,
  original,
  currency = "AED",
  size = "md",
  className,
}: PriceProps) {
  console.log(value,original);
  const onSale = original != null && original > value;
  
  
  return (
    <span className={cn("inline-flex items-baseline gap-2", className)}>
      <span className={cn("font-medium text-foreground", SIZES[size])}>
        {formatPrice(value, currency)}
      </span>
      {onSale && (
        <span className="text-sm text-muted-foreground line-through">
          {formatPrice(original, currency)}
        </span>
      )}
    </span>
  );
}
