"use client";

import { forwardRef, useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Field } from "./field";
import type { TextFieldProps } from "./text-field";

/** Password input with a show/hide toggle. Forwards its ref for RHF. */
export const PasswordField = forwardRef<HTMLInputElement, TextFieldProps>(
  function PasswordField(
    { label, error, hint, icon, required, className, wrapperClassName, id, ...props },
    ref,
  ) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const [visible, setVisible] = useState(false);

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
            type={visible ? "text" : "password"}
            required={required}
            aria-invalid={Boolean(error)}
            className={cn("pr-10", icon && "pl-9", className)}
            {...props}
          />
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
          >
            {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </Field>
    );
  },
);
