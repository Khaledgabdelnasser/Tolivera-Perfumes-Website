import { cn, formatEGP } from "@/lib/utils";

/**
 * Price display honoring the API discount contract: show `effectivePrice`,
 * strike the regular `price`, and only treat it as on-sale when `onSale` is
 * true (never infer a sale from `discountPercent` alone).
 */
export function Price({
  price,
  effectivePrice,
  onSale,
  discountPercent,
  className,
}: {
  price: number;
  effectivePrice: number;
  onSale: boolean;
  discountPercent?: number;
  className?: string;
}) {
  const showSale = onSale && effectivePrice < price;
  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-x-2", className)}>
      <span className="font-medium text-foreground">
        {formatEGP(showSale ? effectivePrice : price)}
      </span>
      {showSale && (
        <>
          <span className="text-sm text-muted-foreground line-through">
            {formatEGP(price)}
          </span>
          {discountPercent ? (
            <span className="text-xs font-medium text-accent">−{discountPercent}%</span>
          ) : null}
        </>
      )}
    </span>
  );
}
