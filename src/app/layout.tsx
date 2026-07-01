import type { Metadata } from "next";
import { Geist, Geist_Mono, Fraunces } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/components/providers/auth-provider";
import { CartProvider } from "@/components/providers/cart-provider";
import { WishlistProvider } from "@/components/providers/wishlist-provider";
import { SiteChrome } from "@/components/layout/site-chrome";
import { SiteHeader } from "@/components/layout/navbar/navbar";
import { SiteFooter } from "@/components/layout/footer/footer";
import { getCategories } from "@/lib/api/catalog";
import { JsonLd } from "@/components/seo/json-ld";
import {
  SITE_DESCRIPTION,
  organizationSchema,
  websiteSchema,
} from "@/lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Editorial display serif for headlines, hero, and prices.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: {
    default: "Tolivera Perfume — Botanical Luxury Fragrances",
    template: "%s · Tolivera Perfume",
  },
  description: SITE_DESCRIPTION,
  applicationName: "Tolivera Perfume",
  keywords: [
    "Tolivera",
    "perfume",
    "luxury fragrance",
    "botanical perfume",
    "signature scent",
    "eau de parfum",
    "perfume Egypt",
    "gift sets",
  ],
  authors: [{ name: "Tolivera Perfume" }],
  creator: "Tolivera Perfume",
  publisher: "Tolivera Perfume",
  // Home is the canonical root; pages override this with their own path.
  alternates: { canonical: "/" },
  formatDetection: { telephone: false, address: false, email: false },
  openGraph: {
    type: "website",
    siteName: "Tolivera Perfume",
    title: "Tolivera Perfume — Botanical Luxury Fragrances",
    description: SITE_DESCRIPTION,
    url: "/",
    locale: "en_US",
    // og:image / twitter:image come from the branded opengraph-image.tsx routes
    // (site default at app/, plus shop + product overrides).
  },
  twitter: {
    card: "summary_large_image",
    title: "Tolivera Perfume — Botanical Luxury Fragrances",
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Catalog nav is data-driven (cached 1h; [] on failure). The chrome is hidden
  // on auth routes by SiteChrome, so home + shop pages share it from the root.
  const { data: categories } = await getCategories();

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} antialiased`}
      >
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <SiteChrome
                header={<SiteHeader categories={categories} />}
                footer={<SiteFooter categories={categories} />}
              >
                {children}
              </SiteChrome>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
        <Toaster richColors />
      </body>
    </html>
  );
}
