/**
 * Shared brand share-card layout for the static `opengraph-image` routes
 * (site default + shop). Typographic on the pine→ivory→champagne palette so it
 * needs no photo. Returns a plain element tree consumed by `next/og`'s
 * ImageResponse (Satori) — not a DOM component, so keep to Satori-safe CSS
 * (flexbox only, every multi-child box has display:flex).
 */
export const OG_SIZE = { width: 1200, height: 630 };

const PINE_TOP = "#14372a";
const PINE_BOTTOM = "#0d261d";
const IVORY = "#f7f3ea";
const CHAMPAGNE = "#e7d3a1";
const MUTED = "#d8d2c4";
const FAINT = "#b9b3a4";

export function BrandOgCard({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        backgroundColor: PINE_BOTTOM,
        backgroundImage: `linear-gradient(135deg, ${PINE_TOP} 0%, ${PINE_BOTTOM} 100%)`,
        fontFamily: "sans-serif",
        color: IVORY,
      }}
    >
      {/* Brand row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          fontSize: 26,
          letterSpacing: 8,
          textTransform: "uppercase",
          color: CHAMPAGNE,
        }}
      >
        Tolivera Perfume
      </div>

      {/* Headline block */}
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            display: "flex",
            fontSize: 24,
            letterSpacing: 6,
            textTransform: "uppercase",
            color: CHAMPAGNE,
            marginBottom: 20,
          }}
        >
          {eyebrow}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 84,
            fontWeight: 700,
            lineHeight: 1.02,
            maxWidth: 1000,
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 32,
            marginTop: 26,
            color: MUTED,
            maxWidth: 860,
            lineHeight: 1.3,
          }}
        >
          {subtitle}
        </div>
      </div>

      {/* Accent footer */}
      <div style={{ display: "flex", alignItems: "center" }}>
        <div style={{ display: "flex", width: 64, height: 4, backgroundColor: CHAMPAGNE }} />
        <div
          style={{
            display: "flex",
            marginLeft: 20,
            fontSize: 22,
            letterSpacing: 2,
            color: FAINT,
          }}
        >
          Authentic & sealed · Delivered across Egypt
        </div>
      </div>
    </div>
  );
}
