import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  getProduct,
  getProductList,
  getProductReviews,
} from "@/lib/api/catalog.server";
import { DEMO_IMAGES, fillRail, pageRoutes, shopPath } from "@/constants";
import {
  ProductGallery,
  ProductInfo,
  ProductNotesPanel,
} from "@/components/routes/product";
import { ProductCard } from "@/components/shared/product-card";
import { SafeImage } from "@/components/shared/safe-image";
import { FeatureStrip } from "@/components/routes/home";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product not found" };

  return {
    title: product.name,
    description:
      product.description ?? `Shop ${product.name} at TOLIVERA Perfumes.`,
    openGraph: {
      title: product.name,
      images: product.images?.[0] ? [product.images[0]] : [],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
console.log(product);

  const [reviews, relatedRaw] = await Promise.all([
    getProductReviews(product.id, 1, 6),
    getProductList({ sort: "best_sellers", limit: 8 }),
  ]);

  // "You may also like" — real best sellers (minus this product), padded with
  // demo products so the rail stays full while the catalog is sparse.
  const related = fillRail(
    relatedRaw.filter((item) => item.id !== product.id),
    4,
    2,
  );

  return (
    <>
      <div className="container py-8">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={pageRoutes.HOME}>Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={pageRoutes.SHOP}>Shop</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{product.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="mt-6 grid gap-8 lg:grid-cols-2 xl:grid-cols-[1.5fr_1fr_19rem] xl:gap-10">
          <ProductGallery images={product.images} name={product.name} />
          <ProductInfo product={product} />
          <ProductNotesPanel
            product={product}
            reviews={reviews.results}
            reviewCount={reviews.count}
            className="lg:col-span-2 xl:col-span-1"
          />
        </div>

        <section className="mt-16">
          <h2 className="mb-8 font-serif text-xl font-semibold uppercase tracking-wide text-foreground md:text-2xl">
            You may also like
          </h2>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>

            <Link
              href={shopPath()}
              className="group flex overflow-hidden rounded-2xl border border-border bg-secondary"
            >
              <SafeImage
                src={DEMO_IMAGES.gift}
                alt="Tolivera gift set"
                wrapperClassName="w-2/5 shrink-0"
                className="transition-transform duration-500 group-hover:scale-105"
              />
              <div className="flex flex-1 flex-col justify-center p-6">
                <h3 className="font-serif text-lg font-semibold uppercase tracking-wide text-foreground">
                  Crafted for true individuals
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Each Tolivera fragrance is meticulously crafted with the finest
                  ingredients from around the world.
                </p>
                <span className="label-caps mt-5 inline-flex items-center gap-1.5 text-primary">
                  Discover more
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          </div>
        </section>
      </div>

      <FeatureStrip />
    </>
  );
}
