/**
 * Extract a human-readable message from whichever error envelope the API returns:
 *  - wrapped:  { error: { message, errors: [{ message }] } }
 *  - NestJS:   { message, errors: { field: [msg] } | [{ message }] }
 * Falls back to `fallback` when nothing usable is found.
 */

function firstArrayMessage(value: unknown): string | null {
  if (Array.isArray(value) && value.length) {
    const first = value[0];
    if (typeof first === "string") return first;
    if (first && typeof first === "object" && "message" in first) {
      const message = (first as { message?: unknown }).message;
      if (typeof message === "string") return message;
    }
  }
  return null;
}

export function apiErrorMessage(error: unknown, fallback: string): string {
  if (!error || typeof error !== "object") return fallback;
  const body = error as Record<string, unknown>;

  // Wrapped shape: { error: { message, errors: [{ message }] } }
  const wrapped = body.error;
  if (wrapped && typeof wrapped === "object") {
    const inner = wrapped as Record<string, unknown>;
    if (typeof inner.message === "string") return inner.message;
    const fromInner = firstArrayMessage(inner.errors);
    if (fromInner) return fromInner;
  }

  // NestJS ValidationPipe shape: { message, errors: { field: [msg] } }
  const errors = body.errors;
  if (errors && typeof errors === "object" && !Array.isArray(errors)) {
    const first = Object.values(errors as Record<string, unknown>)[0];
    const fromField = firstArrayMessage(first);
    if (fromField) return fromField;
  }
  const fromTop = firstArrayMessage(errors);
  if (fromTop) return fromTop;

  if (typeof body.message === "string") return body.message;
  return fallback;
}
