"use client";

import { useEffect, useRef } from "react";

import { useAuth } from "@/components/providers/auth-provider";
import { clientFetch } from "@/lib/actions/clientFetch";

/**
 * Tracks a product view server-side by POSTing to `/recently-viewed` when an
 * authenticated shopper opens a product page. Renders nothing.
 *
 * Fire-and-forget: clientFetch never throws (it returns a result), and a failed
 * track shouldn't affect the page. The ref dedupes per product so React's
 * double-invoked effects (dev/strict mode) don't double-count a single view.
 */
export function ProductViewTracker({ productId }: { productId: string }) {
  const { isAuthenticated } = useAuth();
  const trackedId = useRef<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (trackedId.current === productId) return;
    trackedId.current = productId;

    void clientFetch({
      endpoint: "/recently-viewed",
      method: "POST",
      includeAuth: true,
      data: { product_id: productId },
    });
  }, [isAuthenticated, productId]);

  return null;
}
