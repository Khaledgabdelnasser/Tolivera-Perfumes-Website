import { Skeleton } from "@/components/ui/skeleton";
import { ProductCardSkeleton } from "@/components/commerce/product-card-skeleton";

export default function ShopLoading() {
  return (
    <div>
      {/* Hero */}
      <div className="bg-[var(--ivory)]">
        <div className="container grid items-center gap-10 py-14 sm:py-16 lg:min-h-[600px] lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
          <div className="max-w-xl">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="mt-6 h-3 w-24" />
            <Skeleton className="mt-4 h-16 w-3/4" />
            <Skeleton className="mt-5 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-2/3" />
            <div className="mt-8 flex gap-3">
              <Skeleton className="h-12 w-40 rounded-full" />
              <Skeleton className="h-12 w-40 rounded-full" />
            </div>
          </div>
          <Skeleton className="aspect-[5/6] w-full rounded-3xl sm:aspect-[4/3] lg:aspect-[4/5]" />
        </div>
      </div>

      {/* Sticky bar */}
      <div className="border-b border-border">
        <div className="container space-y-3 py-3">
          <div className="flex gap-2.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-24 rounded-full" />
            ))}
          </div>
          <div className="flex items-center justify-between">
            <Skeleton className="h-11 w-28 rounded-full" />
            <Skeleton className="h-11 w-72 rounded-full" />
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="container py-12 sm:py-16">
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-14 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
