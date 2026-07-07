"use client";

import { MessageSquare } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Rating } from "@/components/shared/rating";
import { EmptyState } from "@/components/shared/empty-state";
import { formatDate, initials } from "@/lib/helpers";
import { cn } from "@/lib/utils";
import type { Product, Review } from "@/lib/types";
import { FragranceNotes } from "./fragrance-notes";

const triggerClass = cn(
  "label-caps rounded-none border-b-2 border-transparent bg-transparent px-1 pb-3 pt-0 text-muted-foreground shadow-none",
  "data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none",
);

function ReviewsPanel({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No reviews yet"
        description="Be the first to share your thoughts on this fragrance."
      />
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      {reviews.map((review) => (
        <div key={review.id} className="border-b border-border pb-6 last:border-0">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-accent text-sm font-medium text-primary">
                {initials(review.user?.name)}
              </span>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {review.user?.name ?? "Customer"}
                </p>
                <Rating value={review.rating} size={12} countStyle="none" />
              </div>
            </div>
            <span className="text-xs text-muted-foreground">
              {formatDate(review.created_at)}
            </span>
          </div>
          {review.comment && (
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {review.comment}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

export function ProductTabs({
  product,
  reviews,
  reviewCount,
}: {
  product: Product;
  reviews: Review[];
  reviewCount: number;
}) {
  const tabs = [
    { value: "description", label: "Description" },
    { value: "notes", label: "Notes" },
    { value: "ingredients", label: "Ingredients" },
    { value: "reviews", label: `Reviews (${reviewCount})` },
    { value: "shipping", label: "Shipping" },
  ];

  return (
    <Tabs defaultValue="description" className="w-full">
      <TabsList className="no-scrollbar h-auto w-full justify-start gap-6 overflow-x-auto rounded-none border-b border-border bg-transparent p-0">
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value} className={triggerClass}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="description" className="pt-8">
        <div className="max-w-prose space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            {product.description ||
              `${product.name} is a sophisticated fragrance crafted to leave a lasting impression — a refined balance of rich, precious notes for those who command attention.`}
          </p>
        </div>
      </TabsContent>

      <TabsContent value="notes" className="pt-8">
        <FragranceNotes />
      </TabsContent>

      <TabsContent value="ingredients" className="pt-8">
        <div className="max-w-prose space-y-3 text-sm leading-relaxed text-muted-foreground">
          <p>
            Alcohol Denat., Parfum (Fragrance), Aqua (Water), Limonene, Linalool,
            Coumarin, Citral, Geraniol.
          </p>
          <p className="text-xs">
            Representative composition. Always refer to the packaging for the
            definitive ingredient list.
          </p>
        </div>
      </TabsContent>

      <TabsContent value="reviews" className="pt-8">
        <ReviewsPanel reviews={reviews} />
      </TabsContent>

      <TabsContent value="shipping" className="pt-8">
        <ul className="max-w-prose space-y-2.5 text-sm leading-relaxed text-muted-foreground">
          <li>• Free delivery on all qualifying orders.</li>
          <li>• Standard dispatch within 24 hours, delivered in 2–4 business days.</li>
          <li>• Secure, 100% authentic products with signature gift packaging.</li>
          <li>• Hassle-free returns within 14 days of delivery.</li>
        </ul>
      </TabsContent>
    </Tabs>
  );
}
