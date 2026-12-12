/* eslint-disable @next/next/no-img-element -- Local Figma preview assets. */
"use client";
import Link from "next/link";
import { useReviewSummary } from "../hooks/use-review-summary";
import { usesMockReviews } from "../services/review-summary.config";
import { reviews } from "../data/reviews";
import { FitSummary, ReviewCard, ReviewCount } from "./review-ui";

export function ProductReviewLink({ productId }: { productId: string }) {
  const { data } = useReviewSummary(productId);
  return (
    <Link
      className="product-review-link"
      href={`/products/${encodeURIComponent(productId)}/reviews`}
    >
      {data && data.reviewCount > 0 && usesMockReviews() && (
        <img src="/images/werent/product-stars.svg" alt="3.8 out of 5 stars" />
      )}
      <ReviewCount productId={productId} />
    </Link>
  );
}

export function ProductReviews({ productId }: { productId: string }) {
  const { data } = useReviewSummary(productId);
  return (
    <section className="review-preview" aria-label="Product reviews">
      <FitSummary productId={productId} preview />
      {data && data.reviewCount > 0 && usesMockReviews() && (
        <>
          <img
            className="preview-line"
            src="/images/werent/preview-line.svg"
            alt=""
          />
          <ReviewCard review={reviews[0]} full />
        </>
      )}
    </section>
  );
}
