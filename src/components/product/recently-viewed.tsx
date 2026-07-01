"use client";

import { useEffect, useState } from "react";

import { clientFetch } from "@/lib/actions/clientFetch";
import { pickList } from "@/lib/api/list";
import type { Product } from "@/lib/types";
import {
  getRecentlyViewed,
  recordRecentlyViewed,
  type RecentItem,
} from "@/lib/product/recently-viewed";
import { useAuth } from "@/components/providers/auth-provider";
import { SectionHeader } from "@/components/commerce/section-header";
import { CompactProductCard } from "@/components/commerce/compact-product-card";

/** Pull a Product out of a recently-viewed entry (a Product, or `{ product }`). */
function extractProduct(entry: unknown): Product | null {
  if (!entry || typeof entry !== "object") return null;
  const e = entry as { product?: Product } & Partial<Product>;
  if (e.product && typeof e.product === "object") return e.product;
  if (typeof e.id === "string" && typeof e.slug === "string") return e as Product;
  return null;
}

function toRailItem(p: Product): RecentItem {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    image: p.images?.[0],
    price: p.price,
    effective_price: p.effective_price,
    on_sale: p.on_sale,
  };
}

/**
 * Records the current product as viewed, then shows the others as a rail.
 * Signed-in shoppers get the server-tracked list (GET /recently-viewed); guests
 * fall back to the local list.
 */
export function RecentlyViewed({ current }: { current: RecentItem }) {
  const { isAuthenticated, status } = useAuth();
  const [items, setItems] = useState<RecentItem[]>([]);

  useEffect(() => {
    // Keep the local list current as a guest fallback (the server view is
    // tracked separately by ProductViewTracker).
    recordRecentlyViewed(current);
    if (status === "loading") return;

    let active = true;
    (async () => {
      if (isAuthenticated) {
        const res = await clientFetch<unknown>({
          endpoint: "/recently-viewed",
          method: "GET",
          includeAuth: true,
          skipCache: true,
        });
        const products = pickList<unknown>(res.data)
          .map(extractProduct)
          .filter((p): p is Product => p !== null)
          .map(toRailItem);
        if (active) setItems(products.filter((i) => i.id !== current.id));
      } else {
        if (active) {
          setItems(getRecentlyViewed().filter((i) => i.id !== current.id));
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [current, isAuthenticated, status]);

  if (items.length === 0) return null;

  return (
    <section className="border-t border-border py-12">
      <SectionHeader eyebrow="Lately" title="Recently viewed" />
      <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-6 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
        {items.slice(0, 4).map((item) => (
          <div key={item.id} className="w-40 shrink-0 sm:w-auto">
            <CompactProductCard product={item} />
          </div>
        ))}
      </div>
    </section>
  );
}
