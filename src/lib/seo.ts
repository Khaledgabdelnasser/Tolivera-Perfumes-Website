import type { Product } from "@/lib/types";

/**
 * Central SEO constants + structured-data (JSON-LD) builders. Kept in one place
 * so canonical URLs, the Organization identity, and Product rich-result schema
 * never drift between pages.
 *
 * `SITE_URL` mirrors the fallback used by sitemap.ts / robots.ts so absolute
 * URLs are consistent everywhere. Set NEXT_PUBLIC_SITE_URL in the environment.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const SITE_NAME = "Tolivera Perfume";

export const SITE_DESCRIPTION =
  "Tolivera Perfume — botanical luxury fragrances. Discover signature scents, gift sets, and new arrivals, delivered across Egypt with cash on delivery.";

/** The brand's canonical social/profile URLs (feeds the Organization `sameAs`). */
export const SITE_SOCIALS = ["https://instagram.com/tolivera"];

/** Resolve a site-relative path to an absolute URL. */
export function absoluteUrl(path = ""): string {
  if (!path) return SITE_URL;
  return path.startsWith("http") ? path : `${SITE_URL}${path}`;
}

/** Trim copy to a clean meta-description length (~160 chars) without cutting a word. */
export function metaDescription(
  text: string | null | undefined,
  fallback = SITE_DESCRIPTION,
  max = 160
): string {
  const clean = (text ?? "").replace(/\s+/g, " ").trim();
  if (!clean) return fallback;
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

type JsonLd = Record<string, unknown>;

/** Organization identity — powers the Google knowledge panel / brand entity. */
export function organizationSchema(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl("/logo.png"),
    sameAs: SITE_SOCIALS,
  };
}

/** WebSite entity — enables the sitelinks search box in Google results. */
export function websiteSchema(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/shop?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/** A single breadcrumb trail as BreadcrumbList JSON-LD. */
export function breadcrumbSchema(
  items: { name: string; path: string }[]
): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/**
 * Product rich-result schema (Offer + optional AggregateRating). Money is stored
 * in minor units, so prices are divided by 100 for schema.org's decimal format.
 */
export function productSchema(product: Product): JsonLd {
  const schema: JsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: metaDescription(product.description),
    image: product.images.map((src) => absoluteUrl(src)),
    sku: product.id,
    brand: { "@type": "Brand", name: product.category?.name ?? SITE_NAME },
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/product/${product.slug}`),
      priceCurrency: product.currency,
      price: (product.effective_price / 100).toFixed(2),
      availability:
        product.quantity > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  // Only emit a rating when there is at least one — Google flags empty ratings.
  if (product.rating_count > 0) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: product.rating_avg,
      reviewCount: product.rating_count,
    };
  }

  return schema;
}
