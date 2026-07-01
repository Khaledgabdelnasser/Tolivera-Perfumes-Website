import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Personal/transactional routes shouldn't be indexed.
      disallow: [
        "/cart",
        "/checkout",
        "/wishlist",
        // /profile covers account management (/profile/orders, /profile/settings, …).
        "/profile",
        "/login",
        "/register",
      ],
    },
    sitemap: `${BASE}/sitemap.xml`,
  };
}
