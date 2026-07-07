/**
 * Display formatters. All money from the API is an integer in **minor units**
 * (e.g. `19999` = `199.99`), so every price goes through `formatPrice`.
 */

/** Format minor-unit money for display, e.g. `formatPrice(22000, "aed")` → "AED 220". */
export function formatPrice(minorUnits: number, currency = "AED"): string {
  const amount = (minorUnits ?? 0) / 100;
  const code = (currency || "AED").toUpperCase();
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      // Show decimals only when the amount actually has them.
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${code} ${amount.toLocaleString("en-US")}`;
  }
}

/** The percent-off for a product/line, or `null` when there's no discount. */
export function discountPercent(
  original: number | null | undefined,
  effective: number,
): number | null {
  if (!original || original <= effective) return null;
  return Math.round(((original - effective) / original) * 100);
}

/** Human date, e.g. "13 Jun 2026". */
export function formatDate(iso: string | Date | undefined): string {
  if (!iso) return "";
  const date = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

/** `1 review` / `128 reviews`. */
export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count.toLocaleString("en-US")} ${count === 1 ? singular : plural}`;
}

/** Trim text to `max` chars on a word boundary, adding an ellipsis. */
export function truncate(text: string, max: number): string {
  if (!text || text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(" ", max)).trim()}…`;
}

/** Initials for avatar fallbacks, e.g. "Ahmed Khan" → "AK". */
export function initials(name?: string | null): string {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
