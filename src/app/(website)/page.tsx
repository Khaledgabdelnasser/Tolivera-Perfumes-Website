import { getBrands, getProductList } from "@/lib/api/catalog.server";
import { DEMO_BRANDS, DEMO_IMAGES, fillRail } from "@/constants";
import {
  BestSellers,
  Brands,
  CategoryShowcase,
  FeatureStrip,
  Hero,
  InstagramFeed,
  NewArrivals,
  Newsletter,
  PromoCards,
  TrustBadges,
} from "@/components/routes/home";

export default async function HomePage() {
  const [bestSellers, newArrivals, brands] = await Promise.all([
    getProductList({ sort: "best_sellers", limit: 8 }),
    getProductList({ sort: "new_arrivals", limit: 8 }),
    getBrands(),
  ]);

  // Real products first, padded with demo products so the rails look full.
  const bestSellersRail = fillRail(bestSellers, 8, 0);
  const newArrivalsRail = fillRail(newArrivals, 5, 4);

  // Real brands first; fall back to the demo houses so the strip is never empty.
  const brandStrip = brands.length ? brands.slice(0, 6) : DEMO_BRANDS;

  // The Instagram strip is a brand/social feed, not the catalog — use the
  // curated branded set so it stays on-brand regardless of catalog contents.
  const instagramImages = DEMO_IMAGES.instagram;

  return (
    <>
      <Hero />
      <TrustBadges />
      <CategoryShowcase />
      <Brands brands={brandStrip} />
      <BestSellers products={bestSellersRail} />
      <FeatureStrip />
      <NewArrivals products={newArrivalsRail} />
      <PromoCards />

      <section className="container py-16">
        <div className="grid gap-10 rounded-3xl border border-border bg-secondary p-8 md:p-12 lg:grid-cols-2 lg:items-center">
          <Newsletter />
          <InstagramFeed images={instagramImages} />
        </div>
      </section>
    </>
  );
}
