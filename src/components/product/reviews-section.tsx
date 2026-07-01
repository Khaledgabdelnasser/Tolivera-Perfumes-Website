"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Star } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { pageRoutes } from "@/constants";
import type { Product, Review } from "@/lib/types";
import { useAuth } from "@/components/providers/auth-provider";
import { clientFetch } from "@/lib/actions/clientFetch";
import { Button } from "@/components/ui/button";

/**
 * Dedicated social-proof section (no longer buried in a tab): an aggregate
 * score, large review cards, and the write-a-review form.
 */
export function ReviewsSection({
  product,
  reviews,
}: {
  product: Product;
  reviews: Review[];
}) {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (rating < 1) {
      toast.error("Please choose a rating.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await clientFetch({
        endpoint: `/products/${product.id}/reviews`,
        method: "POST",
        includeAuth: true,
        data: { rating, comment: comment.trim() || undefined },
      });
      if (res.error) {
        const message =
          res.status === 409
            ? "You've already reviewed this fragrance."
            : res.error.error?.message ?? "Couldn't submit your review.";
        toast.error(message);
        return;
      }
      toast.success("Thank you for your review.");
      setRating(0);
      setComment("");
      router.refresh();
    } catch {
      toast.error("Couldn't submit your review.");
    } finally {
      setSubmitting(false);
    }
  }

  const score = (product.rating_avg ?? 0).toFixed(1);
  const hasReviews = product.rating_count > 0;

  return (
    <section id="reviews" className="border-t border-border py-16 sm:py-24">
      <div className="container">
        <div className="text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-accent" />
            Loved by customers
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            Reviews
          </h2>
        </div>

        {/* Aggregate */}
        <div className="mx-auto mt-10 flex max-w-3xl flex-col items-center gap-3 rounded-3xl bg-card p-8 text-center ring-1 ring-border/60">
          <div className="flex items-end gap-2">
            <span className="font-display text-6xl font-semibold leading-none">
              {hasReviews ? score : "—"}
            </span>
            <span className="pb-1 text-2xl text-muted-foreground">/5</span>
          </div>
          <div className="flex items-center gap-1 text-accent">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "size-5",
                  i < Math.round(product.rating_avg ?? 0)
                    ? "fill-accent"
                    : "fill-transparent text-muted-foreground/30"
                )}
              />
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            {hasReviews
              ? `Based on ${product.rating_count} ${product.rating_count === 1 ? "review" : "reviews"}`
              : "Be the first to share your impression"}
          </p>
        </div>

        {/* Review cards */}
        {reviews.length > 0 && (
          <div className="mx-auto mt-10 grid max-w-4xl gap-5 sm:grid-cols-2">
            {reviews.map((review) => (
              <figure
                key={review.id}
                className="flex flex-col rounded-3xl bg-card p-6 shadow-sm ring-1 ring-border/60"
              >
                <div className="flex items-center gap-1 text-accent">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star key={i} className="size-4 fill-accent" />
                  ))}
                </div>
                {review.comment && (
                  <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-foreground/90">
                    {review.comment}
                  </blockquote>
                )}
                <figcaption className="mt-5 flex items-center gap-3 border-t border-border/60 pt-4">
                  <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 font-display text-lg font-medium text-primary">
                    {(review.user?.name ?? "A").charAt(0).toUpperCase()}
                  </span>
                  <div className="leading-tight">
                    <p className="text-sm font-medium text-foreground">
                      {review.user?.name ?? "Anonymous"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(review.created_at).toLocaleDateString("en-GB", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        )}

        {/* Write a review */}
        <div className="mx-auto mt-10 max-w-3xl rounded-3xl border border-border p-6 sm:p-8">
          {isAuthenticated ? (
            <form onSubmit={submit}>
              <p className="font-display text-lg font-medium">Share your impression</p>
              <div className="mt-3 flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => {
                  const value = i + 1;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-label={`${value} star${value > 1 ? "s" : ""}`}
                      onMouseEnter={() => setHover(value)}
                      onMouseLeave={() => setHover(0)}
                      onClick={() => setRating(value)}
                    >
                      <Star
                        className={cn(
                          "size-7 transition",
                          (hover || rating) >= value
                            ? "fill-accent text-accent"
                            : "fill-transparent text-muted-foreground/40"
                        )}
                      />
                    </button>
                  );
                })}
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={2000}
                rows={3}
                placeholder="Tell us how it wears, how long it lasts, when you reach for it…"
                className="mt-4 w-full rounded-xl border border-input bg-card p-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
              />
              <Button type="submit" disabled={submitting} className="mt-4 h-11 rounded-full">
                {submitting ? "Submitting…" : "Submit review"}
              </Button>
            </form>
          ) : (
            <p className="text-sm text-muted-foreground">
              <Link
                href={pageRoutes.LOGIN}
                className="text-primary underline underline-offset-4"
              >
                Sign in
              </Link>{" "}
              to write a review.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
