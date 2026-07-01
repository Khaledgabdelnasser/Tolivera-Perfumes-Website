import { ImageResponse } from "next/og";

import { BrandOgCard } from "@/components/seo/brand-og-card";

// Site-wide default share card — used by the homepage and any route without its
// own opengraph-image (about, contact, faq, legal…). Product and shop override.
export const alt = "Tolivera Perfume — Botanical Luxury Fragrances";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <BrandOgCard
        eyebrow="Botanical Luxury Fragrances"
        title="Find your signature scent"
        subtitle="Signature scents, gift sets and new arrivals — botanical luxury, delivered across Egypt."
      />
    ),
    { ...size }
  );
}
