import { Plus } from "lucide-react";

import { cn } from "@/lib/utils";

/** Large premium "add address" action (brand green, 52px, icon + label). */
export function AddAddressButton({
  onClick,
  className,
}: {
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-[52px] shrink-0 items-center gap-2 rounded-2xl bg-primary px-6 text-sm font-medium text-primary-foreground transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className
      )}
    >
      <Plus className="size-4" />
      Add new address
    </button>
  );
}
