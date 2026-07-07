import type { Metadata } from "next";
import { Geist_Mono, Jost, Playfair_Display } from "next/font/google";
import "./globals.css";

import { cn } from "@/lib/utils";
import { BRAND, SITE_URL } from "@/constants";
import { AppProviders } from "@/components/providers";
import { Toaster } from "@/components/ui/sonner";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND.name} ${BRAND.suffix} — ${BRAND.tagline}`,
    template: `%s · ${BRAND.name}`,
  },
  description:
    "Experience timeless luxury fragrances crafted for unforgettable moments. Shop men's, women's, and luxury perfumes at TOLIVERA.",
  keywords: ["perfume", "luxury fragrance", "eau de parfum", "TOLIVERA", "oud", "cologne"],
  openGraph: {
    type: "website",
    siteName: `${BRAND.name} ${BRAND.suffix}`,
    title: `${BRAND.name} ${BRAND.suffix} — ${BRAND.tagline}`,
    description: "The art of luxury fragrance. Timeless scents for unforgettable moments.",
    url: SITE_URL,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          jost.variable,
          playfair.variable,
          geistMono.variable,
          "flex min-h-screen flex-col font-sans antialiased ",
        )}
      >
        {/* Providers + toaster are shared by every route group; the chrome (nav,
            footer, …) lives in (website)/layout so (auth) can stay chrome-free. */}
        <AppProviders>
          {children}
          <Toaster richColors position="top-right" />
        </AppProviders>
      </body>
    </html>
  );
}
