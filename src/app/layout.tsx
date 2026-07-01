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
  description:
    "Tolivera Perfume — botanical luxury fragrances. Discover signature scents, gift sets, and new arrivals.",
  openGraph: {
    type: "website",
    siteName: "Tolivera Perfume",
    locale: "en_US",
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
