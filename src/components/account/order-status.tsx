import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/lib/types";

/** Luxury status pill: champagne for pending, green for paid/delivered, gray for cancelled. */
const STYLES: Record<OrderStatus, { pill: string; dot: string }> = {
  PENDING: { pill: "bg-[var(--champagne)]/20 text-[var(--brass-600)]", dot: "bg-[var(--brass-500)]" },
  PAID: { pill: "bg-success/15 text-success", dot: "bg-success" },
  SHIPPED: { pill: "bg-info/15 text-info", dot: "bg-info" },
  DELIVERED: { pill: "bg-success/15 text-success", dot: "bg-success" },
  CANCELLED: { pill: "bg-secondary text-muted-foreground", dot: "bg-muted-foreground/60" },
};

const FALLBACK = { pill: "bg-secondary text-muted-foreground", dot: "bg-muted-foreground/60" };

export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  const s = STYLES[status] ?? FALLBACK;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        s.pill,
        className
      )}
    >
      <span className={cn("size-1.5 rounded-full", s.dot)} />
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}

/** Backwards-compatible alias (orders list / order detail import this name). */
export const OrderStatusPill = OrderStatusBadge;
