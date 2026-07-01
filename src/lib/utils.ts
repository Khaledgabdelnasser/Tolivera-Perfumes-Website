import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * The storefront API returns all money in integer **minor units**
 * (e.g. `19999` = 199.99 EGP). Format it for display as `"199.99 EGP"`.
 */
export function formatEGP(minorUnits: number): string {
  const major = (minorUnits ?? 0) / 100
  const amount = new Intl.NumberFormat("en-EG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(major)
  return `${amount} EGP`
}

/**
 * Convert a major-unit price (e.g. from a price-range filter input) to the
 * integer minor units the API expects for `min_price` / `max_price`.
 */
export function toMinorUnits(major: number): number {
  return Math.round((major ?? 0) * 100)
}
