import type { Metadata } from "next";

import { getProducts } from "@/lib/api/catalog";
import { WishlistView } from "@/components/account/wishlist/wishlist-view";

export const metadata: Metadata = {
  title: "Wishlist",
};

// Standalone shopping destination (no account sidebar) — the wishlist is part
// of the shopping journey, closer to the cart than to account settings. It
// works signed-out (localStorage). Best-sellers seed the recommendations.
export default async function WishlistPage() {
  const recommended = await getProducts({ sort: "best_sellers", limit: 8 });

  return (
    <div className="container py-8 sm:py-12">
      <WishlistView recommended={recommended.data} />
    </div>
  );
}
