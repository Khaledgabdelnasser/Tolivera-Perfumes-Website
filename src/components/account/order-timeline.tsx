import { Check, X } from "lucide-react";

import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/lib/types";

/**
 * Vertical order progress timeline, derived from the order status:
 * Ordered → Processing → Shipped → Delivered (or a cancelled branch).
 */
const STEPS = ["Ordered", "Processing", "Shipped", "Delivered"] as const;

const REACHED: Record<OrderStatus, number> = {
  PENDING: 0,
  PAID: 1,
  SHIPPED: 2,
  DELIVERED: 3,
  CANCELLED: 0,
};

export function OrderTimeline({
  status,
  createdAt,
}: {
  status: OrderStatus;
  createdAt?: string;
}) {
  const cancelled = status === "CANCELLED";
  const reached = REACHED[status] ?? 0;

  const steps: { label: string; done: boolean; cancelled: boolean }[] = cancelled
    ? [
        { label: "Ordered", done: true, cancelled: false },
        { label: "Cancelled", done: false, cancelled: true },
      ]
    : STEPS.map((label, i) => ({ label, done: i <= reached, cancelled: false }));

  const orderedDate = createdAt
    ? new Date(createdAt).toLocaleDateString("en-GB", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

  return (
    <ol className="space-y-0">
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={step.label} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "flex size-5 items-center justify-center rounded-full text-[10px]",
                  step.cancelled
                    ? "bg-destructive text-white"
                    : step.done
                      ? "bg-primary text-primary-foreground"
                      : "border-2 border-border bg-card"
                )}
              >
                {step.cancelled ? (
                  <X className="size-3" />
                ) : step.done ? (
                  <Check className="size-3" />
                ) : null}
              </span>
              {!last && (
                <span
                  className={cn(
                    "my-1 w-px flex-1",
                    step.done && !step.cancelled ? "bg-primary/40" : "bg-border"
                  )}
                />
              )}
            </div>
            <div className={cn(last ? "pb-0" : "pb-5")}>
              <p
                className={cn(
                  "text-sm leading-5",
                  step.cancelled
                    ? "font-medium text-destructive"
                    : step.done
                      ? "font-medium text-foreground"
                      : "text-muted-foreground"
                )}
              >
                {step.label}
              </p>
              {step.label === "Ordered" && orderedDate && (
                <p className="text-xs text-muted-foreground">{orderedDate}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
