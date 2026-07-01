import Link from "next/link";
import Image from "next/image";

import { cn } from "@/lib/utils";
import { Price } from "./price";

export interface CompactProduct {
  slug: string;
  name: string;
  image?: string;
  price: number;
  effective_price: number;
  on_sale: boolean;
}

/** Lightweight card for snapshot-based rails (recently viewed, wishlist). */
export function CompactProductCard({
  product,
  className,
}: {
  product: CompactProduct;
  className?: string;
}) {
  return (
    <Link href={`/product/${product.slug}`} className={cn("group block", className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-secondary">
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, 25vw"
            className="object-cover transition duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="font-display text-2xl text-muted-foreground">T</span>
          </div>
        )}
      </div>
      <h3 className="mt-3 line-clamp-1 text-sm font-medium">{product.name}</h3>
      <Price
        className="mt-1 text-sm"
        price={product.price}
        effectivePrice={product.effective_price}
        onSale={product.on_sale}
      />
    </Link>
  );
}
