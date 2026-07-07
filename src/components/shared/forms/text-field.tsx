"use client";

import { forwardRef, useId } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Field } from "./field";

export interface TextFieldProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  /** Optional leading icon (e.g. mail, search). */
  icon?: React.ReactNode;
  wrapperClassName?: string;
}

/** Labelled text input with error/hint. Forwards its ref so RHF `register` works. */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  function TextField(
    { label, error, hint, icon, required, className, wrapperClassName, id, ...props },
    ref,
  ) {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
      <Field
        label={label}
        htmlFor={inputId}
        error={error}
        hint={hint}
        required={required}
        className={wrapperClassName}
      >
        <div className="relative">
          {icon && (
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              {icon}
            </span>
          )}
          <Input
            id={inputId}
            ref={ref}
            required={required}
            aria-invalid={Boolean(error)}
            className={cn(icon && "pl-9", className)}
            {...props}
          />
        </div>
      </Field>
    );
  },
);
