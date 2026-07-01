import { Skeleton } from "@/components/ui/skeleton";

/** Loading placeholder matching ProductCard's shape (for client PLP fetches). */
export function ProductCardSkeleton() {
  return (
    <div>
      <Skeleton className="aspect-[4/5] w-full rounded-lg" />
      <Skeleton className="mt-3 h-3 w-16" />
      <Skeleton className="mt-2 h-4 w-3/4" />
      <Skeleton className="mt-2 h-4 w-20" />
    </div>
  );
}
