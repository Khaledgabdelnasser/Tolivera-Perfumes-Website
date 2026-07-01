import { ImageResponse } from "next/og";

import { getProduct } from "@/lib/api/catalog";
import { formatEGP } from "@/lib/utils";

// Dynamic share card (og:image + twitter:image) — a designed 1200×630 image
// with the product photo scrimmed under the name, price and availability, so a
// shared link previews as a branded card rather than a bare product photo.
export const alt = "Tolivera Perfume";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Brand palette (see globals.css forest/ivory/champagne tokens).
const PINE = "#0d261d";
const IVORY = "#f7f3ea";
const CHAMPAGNE = "#e7d3a1";
const MUTED = "#c9c2b4";

type Props = { params: Promise<{ slug: string }> };

export default async function Image({ params }: Props) {
  const { slug } = await params;
  const { data: product } = await getProduct(slug);

  const name = product?.name ?? "Tolivera Perfume";
  const image = product?.images?.[0];
  const category = product?.category?.name;
  const price = product ? formatEGP(product.effective_price) : null;
  const was =
    product?.on_sale && product.price > product.effective_price
      ? formatEGP(product.price)
      : null;
  const availability =
    product && product.quantity <= 0 ? "Out of stock" : "In stock";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: PINE,
          fontFamily: "sans-serif",
        }}
      >
        {/* Product photo, full bleed */}
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt=""
            width={1200}
            height={630}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "1200px",
              height: "630px",
              objectFit: "cover",
            }}
          />
        )}

        {/* Dark scrim so text stays legible over any photo */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "1200px",
            height: "630px",
            display: "flex",
            backgroundImage: `linear-gradient(180deg, rgba(13,38,29,0.20) 0%, rgba(13,38,29,0.55) 55%, rgba(13,38,29,0.94) 100%)`,
          }}
        />

        {/* Content */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            padding: "56px 64px",
            color: IVORY,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 26,
              letterSpacing: 8,
              textTransform: "uppercase",
              color: CHAMPAGNE,
            }}
          >
            Tolivera Perfume
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            {category && (
              <div
                style={{
                  display: "flex",
                  fontSize: 26,
                  letterSpacing: 4,
                  textTransform: "uppercase",
                  color: CHAMPAGNE,
                  marginBottom: 16,
                }}
              >
                {category}
              </div>
            )}

            <div
              style={{
                display: "flex",
                fontSize: 74,
                fontWeight: 700,
                lineHeight: 1.05,
                maxWidth: 960,
              }}
            >
              {name}
            </div>

            {price && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginTop: 28,
                }}
              >
                <span style={{ fontSize: 46, fontWeight: 700 }}>{price}</span>
                {was && (
                  <span
                    style={{
                      fontSize: 30,
                      marginLeft: 18,
                      color: MUTED,
                      textDecoration: "line-through",
                    }}
                  >
                    {was}
                  </span>
                )}
                <span
                  style={{
                    fontSize: 26,
                    marginLeft: 28,
                    color: CHAMPAGNE,
                  }}
                >
                  · {availability}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
