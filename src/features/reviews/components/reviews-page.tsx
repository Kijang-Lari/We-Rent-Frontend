"use client";
import { useState } from "react";
import { reviews } from "../data/reviews";
import { usesMockReviews } from "../services/review-summary.config";
import { FitSummary, PageHeader, ReviewCard } from "./review-ui";
import { useReviewSummary } from "../hooks/use-review-summary";

export function ReviewsPage({ productId }: { productId: string }) {
  const [filter, setFilter] = useState<"all" | "photos" | "newest">("all");
  const [rating, setRating] = useState(0);
  const { data } = useReviewSummary(productId);
  const availableReviews =
    data && data.reviewCount > 0 && usesMockReviews() ? reviews : [];
  const visible = availableReviews.filter(
    (review) =>
      (filter !== "photos" || review.photo) &&
      (!rating || review.rating === rating),
  );
  if (filter === "newest")
    visible.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  return (
    <main className="review-page app-shell">
      <PageHeader
        title={data ? `Reviews (${data.reviewCount})` : "Reviews"}
        href={`/products/${encodeURIComponent(productId)}`}
      />
      <div className="reviews-layout">
        <aside className="reviews-sidebar">
          <FitSummary productId={productId} />
          <div className="review-filters" aria-label="Filter reviews">
            <button
              type="button"
              aria-pressed={filter === "all"}
              onClick={() => {
                setFilter("all");
                setRating(0);
              }}
            >
              All Reviews
            </button>
            <button
              type="button"
              aria-pressed={filter === "photos"}
              onClick={() => setFilter("photos")}
            >
              Photos/Videos
            </button>
            <button
              type="button"
              aria-pressed={filter === "newest"}
              onClick={() => setFilter("newest")}
            >
              Newest Reviews
            </button>
            <label className="rating-filter">
              <span className="sr-only">Filter by rating</span>
              <select
                value={rating}
                onChange={(event) => setRating(Number(event.target.value))}
              >
                <option value={0}>Rating: All</option>
                {[1, 2, 3, 4, 5].map((star) => (
                  <option key={star} value={star}>
                    {star} Star{star > 1 ? "s" : ""}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </aside>
        <section
          className="reviews-list"
          aria-label="Customer reviews"
          aria-live="polite"
        >
          {data && data.reviewCount > 0 && !usesMockReviews() ? (
            <p className="empty-reviews">
              Review details are currently unavailable.
            </p>
          ) : !data || data.reviewCount === 0 ? null : visible.length ? (
            visible.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))
          ) : (
            <p className="empty-reviews">No reviews match these filters.</p>
          )}
        </section>
      </div>
    </main>
  );
}
