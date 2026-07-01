import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getProduct, getProducts } from "@/lib/api/catalog";
import { getProductReviews } from "@/lib/api/reviews";
import { pageRoutes } from "@/constants";
import { formatEGP } from "@/lib/utils";
import {
  breadcrumbSchema,
  metaDescription,
  productSchema,
  SITE_NAME,
} from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { ProductViewTracker } from "@/components/product/product-view-tracker";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductInfoPanel } from "@/components/product/product-info-panel";
import { FragranceProfile } from "@/components/product/fragrance-profile";
import { ProductDetailsGrid } from "@/components/product/product-details-grid";
import { FragranceStory } from "@/components/product/fragrance-story";
import { WhyYoullLoveIt } from "@/components/product/why-youll-love-it";
import { ReviewsSection } from "@/components/product/reviews-section";
import { CompleteTheCollection } from "@/components/product/complete-the-collection";
import { RecommendedProducts } from "@/components/product/recommended-products";
import { StickyPurchaseBar } from "@/components/product/sticky-purchase-bar";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { data: product } = await getProduct(slug);
  if (!product) return { title: "Product not found", robots: { index: false } };

  const canonical = `/product/${product.slug}`;

  // Clean, product-focused description for search engines.
  const description = metaDescription(
    product.description,
    `Shop ${product.name} at Tolivera Perfume — botanical luxury fragrance, authentic and sealed, delivered across Egypt.`
  );

  // Share-card description: WhatsApp, Facebook, X and Telegram all render
  // og:description, so lead with price + availability so the preview carries
  // real product detail — not just the name and image.
  const priceLabel = formatEGP(product.effective_price);
  const wasLabel = product.on_sale ? ` (was ${formatEGP(product.price)})` : "";
  const availability = product.quantity > 0 ? "In stock" : "Out of stock";
  const shareDescription = metaDescription(
    `${priceLabel}${wasLabel} · ${availability}. ${product.description ?? ""}`,
    `${priceLabel} · ${availability} — botanical luxury fragrance from Tolivera Perfume.`
  );

  const ogTitle = `${product.name} · ${SITE_NAME}`;

  // og:image / twitter:image are supplied by the sibling opengraph-image.tsx —
  // a designed card with the product photo, name and price rendered on it.
  return {
    title: product.name,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      title: ogTitle,
      description: shareDescription,
      url: canonical,
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: shareDescription,
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const { data: product } = await getProduct(slug);
  if (!product) notFound();

  const [reviewsRes, relatedRes, bestRes] = await Promise.all([
    getProductReviews(product.id),
    getProducts({ category_id: product.category_id, limit: 8 }),
    getProducts({ sort: "best_sellers", limit: 12 }),
  ]);

  const reviews = reviewsRes.data;
  const pairWith = relatedRes.data.filter((p) => p.id !== product.id).slice(0, 3);
  const excluded = new Set([product.id, ...pairWith.map((p) => p.id)]);
  const recommended = bestRes.data.filter((p) => !excluded.has(p.id)).slice(0, 8);

  // Structured data mirrors the visual breadcrumb so both stay in sync.
  const breadcrumb = breadcrumbSchema([
    { name: "Home", path: pageRoutes.HOME },
    { name: "Shop", path: pageRoutes.SHOP },
    ...(product.category
      ? [
          {
            name: product.category.name,
            path: `${pageRoutes.SHOP}?category=${product.category_id}`,
          },
        ]
      : []),
    { name: product.name, path: `/product/${product.slug}` },
  ]);

  return (
    <>
      <JsonLd data={[productSchema(product), breadcrumb]} />
      <ProductViewTracker productId={product.id} />

      {/* Section 1 — Hero */}
      <div className="container pt-6 sm:pt-8">
        <nav className="text-xs text-muted-foreground" aria-label="Breadcrumb">
          <Link href={pageRoutes.HOME} className="hover:text-foreground">
            Home
          </Link>
          <span className="px-1.5">/</span>
          <Link href={pageRoutes.SHOP} className="hover:text-foreground">
            Shop
          </Link>
          {product.category && (
            <>
              <span className="px-1.5">/</span>
              <Link
                href={`${pageRoutes.SHOP}?category=${product.category_id}`}
                className="hover:text-foreground"
              >
                {product.category.name}
              </Link>
            </>
          )}
          <span className="px-1.5">/</span>
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="mt-6 grid gap-10 pb-12 lg:grid-cols-2 lg:gap-14">
          <ProductGallery images={product.images} name={product.name} />
          <ProductInfoPanel product={product} />
        </div>
      </div>

      {/* Section 2 — Composition (renders only when the backend has notes) */}
      <FragranceProfile notes={undefined} />

      {/* Section 3 — Story */}
      <FragranceStory product={product} />

      {/* Section 4 — Details (renders only when the backend has scent specs) */}
      <ProductDetailsGrid details={undefined} />

      {/* Section 5 — Why you'll love it */}
      <WhyYoullLoveIt />

      {/* Section 6 — Social proof */}
      <ReviewsSection product={product} reviews={reviews} />

      {/* Section 7 — Complete the collection */}
      <CompleteTheCollection products={pairWith} />

      {/* Section 8 — Recommended */}
      <RecommendedProducts products={recommended} />

      <StickyPurchaseBar product={product} />
    </>
  );
}
