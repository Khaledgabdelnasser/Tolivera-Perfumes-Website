import { ImageResponse } from "next/og";

import { BrandOgCard } from "@/components/seo/brand-og-card";

// Share card for the shop / collection routes.
export const alt = "Shop Fragrances · Tolivera Perfume";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <BrandOgCard
        eyebrow="The Collection"
        title="Shop Fragrances"
        subtitle="Botanical compositions crafted in small batches — explore the full Tolivera atelier."
      />
    ),
    { ...size }
  );
}
