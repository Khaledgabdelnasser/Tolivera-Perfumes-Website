"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  size?: "sm" | "md";
  className?: string;
}

/** Accessible − [n] + quantity control. */
export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 999,
  disabled,
  size = "md",
  className,
}: QuantityStepperProps) {
  const dimensions = size === "sm" ? "size-7" : "size-9";
  const decrease = () => onChange(Math.max(min, value - 1));
  const increase = () => onChange(Math.min(max, value + 1));

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-md border border-border bg-background",
        className,
      )}
    >
      <button
        type="button"
        onClick={decrease}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
        className={cn(
          "grid place-items-center rounded-l-md text-foreground transition-colors",
          "hover:bg-muted disabled:pointer-events-none disabled:opacity-40",
          dimensions,
        )}
      >
        <Minus className="size-3.5" />
      </button>
      <span
        aria-live="polite"
        className={cn(
          "min-w-8 text-center text-sm font-medium tabular-nums",
          size === "sm" && "min-w-7",
        )}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={increase}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
        className={cn(
          "grid place-items-center rounded-r-md text-foreground transition-colors",
          "hover:bg-muted disabled:pointer-events-none disabled:opacity-40",
          dimensions,
        )}
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}
