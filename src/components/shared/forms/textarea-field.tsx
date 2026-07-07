"use client";

import { forwardRef, useId } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "./field";

interface TextareaFieldProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  wrapperClassName?: string;
}

/** Labelled multi-line input with error/hint. Forwards its ref for RHF. */
export const TextareaField = forwardRef<HTMLTextAreaElement, TextareaFieldProps>(
  function TextareaField(
    { label, error, hint, required, className, wrapperClassName, id, ...props },
    ref,
  ) {
    const generatedId = useId();
    const textareaId = id ?? generatedId;

    return (
      <Field
        label={label}
        htmlFor={textareaId}
        error={error}
        hint={hint}
        required={required}
        className={wrapperClassName}
      >
        <Textarea
          id={textareaId}
          ref={ref}
          required={required}
          aria-invalid={Boolean(error)}
          className={className}
          {...props}
        />
      </Field>
    );
  },
);
