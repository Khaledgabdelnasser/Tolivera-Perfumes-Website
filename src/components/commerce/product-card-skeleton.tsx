import { Skeleton } from "@/components/ui/skeleton";

/** Loading placeholder matching LuxuryProductCard's shape (image + eyebrow, name, description, price). */
export function ProductCardSkeleton() {
  return (
    <div>
      <Skeleton className="aspect-[4/5] w-full rounded-2xl" />
      <div className="mt-4 px-0.5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="mt-2 h-5 w-3/4" />
        <Skeleton className="mt-2.5 h-3 w-full" />
        <Skeleton className="mt-1.5 h-3 w-2/3" />
        <Skeleton className="mt-3 h-4 w-16" />
      </div>
    </div>
  );
}
