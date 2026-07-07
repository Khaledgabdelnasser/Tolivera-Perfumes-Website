"use client";

import { useId } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface CheckboxFieldProps {
  label: React.ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  error?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}

/** Checkbox with an inline label (terms, "remember me", filters). */
export function CheckboxField({
  label,
  checked,
  defaultChecked,
  onCheckedChange,
  error,
  disabled,
  id,
  className,
}: CheckboxFieldProps) {
  const generatedId = useId();
  const checkboxId = id ?? generatedId;

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center gap-2.5">
        <Checkbox
          id={checkboxId}
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          onCheckedChange={(state) => onCheckedChange?.(state === true)}
        />
        <Label
          htmlFor={checkboxId}
          className="text-sm font-normal text-muted-foreground"
        >
          {label}
        </Label>
      </div>
      {error && <p className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}
