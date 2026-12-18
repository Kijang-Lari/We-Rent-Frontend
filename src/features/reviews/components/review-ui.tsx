/* eslint-disable @next/next/no-img-element -- Figma raster and SVG assets retain their source geometry. */
"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useReviewSummary } from "../hooks/use-review-summary";
import { usesMockReviews } from "../services/review-summary.config";
import { FitSupport } from "./fit-support";
import { ReviewForm } from "./review-form";
import type { Review } from "../data/reviews";

export function PageHeader({ title, href }: { title?: string; href?: string }) {
  return (
    <header className="page-header">
      <div className="device-status" aria-hidden="true">
        <span>10.53</span>
        <img src="/images/werent/status.svg" alt="" />
      </div>
      <div className="page-navigation">
        {href ? (
          <Link
            href={href}
            className="back-button"
            aria-label="Back to product"
          >
            <img src="/images/werent/back.svg" alt="" />
          </Link>
        ) : (
          <span className="back-button" aria-hidden="true">
            <img src="/images/werent/back.svg" alt="" />
          </span>
        )}
        {title && <h1>{title}</h1>}
      </div>
    </header>
  );
}

const fitLabels = {
  RUNS_SMALL: "Runs small",
  TRUE_TO_SIZE: "True to size",
  RUNS_LARGE: "Runs large",
  MIXED: "Mixed fit",
};

export function FitSummary({
  productId,
  preview = false,
}: {
  productId: string;
  preview?: boolean;
}) {
  const { data, isPending, isError, refetch } = useReviewSummary(productId);
  if (isPending)
    return (
      <div className="fit-loading" role="status">
        Loading review summary…
      </div>
    );
  if (!data)
    return (
      <div className="fit-loading" role="alert">
        Unable to load review summary.{" "}
        <button onClick={() => refetch()} className="text-link">
          Try again
        </button>
      </div>
    );
  if (data.reviewCount === 0)
    return (
      <section
        className={preview ? "fit-summary preview-summary" : "fit-summary"}
        aria-label="Customer fit summary"
        aria-live="polite"
        aria-atomic="true"
      >
        <ReviewForm productId={productId} />
        {preview && (
          <div className="summary-heading">
            <h2>REVIEWS (0)</h2>
          </div>
        )}
        <p className="empty-reviews">Be the first to review</p>
        <FitSupport productId={productId} />
        {isError && (
          <p role="status">
            Review updates unavailable.{" "}
            <button className="text-link" onClick={() => refetch()}>
              Try again
            </button>
          </p>
        )}
      </section>
    );
  if (!data.fitSummary)
    return (
      <section
        className={preview ? "fit-summary preview-summary" : "fit-summary"}
        aria-label="Product review summary"
      >
        <ReviewForm productId={productId} />
        {preview && (
          <div className="summary-heading">
            <h2 aria-live="polite">REVIEWS ({data.reviewCount})</h2>
            <Link
              className="text-link"
              href={`/products/${encodeURIComponent(productId)}/reviews`}
            >
              View More&gt;
            </Link>
          </div>
        )}
        <p role="status">Fit information is currently unavailable.</p>
        <FitSupport productId={productId} />
        {isError && (
          <p role="status">
            Review updates unavailable.{" "}
            <button className="text-link" onClick={() => refetch()}>
              Try again
            </button>
          </p>
        )}
      </section>
    );
  const distribution = data.fitSummary.distribution;
  const rows = [
    ["Runs small", distribution.runsSmall.percentage],
    ["True to Size", distribution.trueToSize.percentage],
    ["Runs large", distribution.runsLarge.percentage],
  ] as const;
  return (
    <section
      className={preview ? "fit-summary preview-summary" : "fit-summary"}
      aria-label="Customer fit summary"
    >
      <ReviewForm productId={productId} />
      {preview ? (
        <div className="summary-heading">
          <h2 aria-live="polite" aria-atomic="true">
            REVIEWS ({data.reviewCount})
          </h2>
          <Link
            className="text-link"
            href={`/products/${encodeURIComponent(productId)}/reviews`}
          >
            View More&gt;
          </Link>
        </div>
      ) : usesMockReviews() ? (
        <div className="overall-rating">
          <strong>3.8</strong>
          <img src="/images/werent/rating-stars.svg" alt="3.8 out of 5 stars" />
        </div>
      ) : null}
      {preview && usesMockReviews() ? (
        <img
          className="preview-rating"
          src="/images/werent/preview-stars.svg"
          alt="3.8 out of 5 stars"
        />
      ) : (
        <h2>Overall fitting</h2>
      )}
      {data.fitSummary.totalResponses === 0 ? (
        <FitSupport productId={productId} />
      ) : (
        <>
          <p className="overall-fit" role="status">
            Overall fit:{" "}
            <strong>
              {data.fitSummary.overallFit &&
                fitLabels[data.fitSummary.overallFit]}
            </strong>
          </p>
          <p className="fit-response-count">
            Based on {data.fitSummary.totalResponses} fit responses
          </p>
          <div
            className="fit-distribution"
            role="group"
            aria-label="Fit distribution"
          >
            {rows.map(([label, value]) => (
              <div className="fit-item" key={label}>
                <span className="fit-percent">{value}%</span>
                <div
                  className="fit-track"
                  role="meter"
                  aria-label={label}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={value}
                >
                  <span
                    style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
                  />
                </div>
                <span className="fit-label">{label}</span>
              </div>
            ))}
          </div>
        </>
      )}
      {isError && (
        <p role="status">
          Review updates unavailable.{" "}
          <button className="text-link" onClick={() => refetch()}>
            Try again
          </button>
        </p>
      )}
    </section>
  );
}

export function ReviewCard({
  review,
  full = false,
}: {
  review: Review;
  full?: boolean;
}) {
  const [liked, setLiked] = useState(false);
  const [expanded, setExpanded] = useState(full);
  const modal = useRef<HTMLDialogElement>(null);
  const isLong = review.id === "fatih";
  return (
    <Card className="review-card" aria-label={`Review by ${review.name}`}>
      <CardHeader className="review-card-header">
        <img
          className="review-avatar"
          src={`/images/werent/${review.id}.png`}
          alt={review.name}
        />
        <div className="review-meta">
          <img
            src={`/images/werent/${review.rating === 1 ? "one-star" : "five-stars"}.svg`}
            alt={`${review.rating} out of 5 stars`}
          />
          <p>{review.measurements}</p>
        </div>
        <button
          type="button"
          className={`like-button ${liked ? "is-liked" : ""}`}
          aria-label={`${liked ? "Unlike" : "Like"} review by ${review.name}`}
          aria-pressed={liked}
          onClick={() => setLiked(!liked)}
        >
          <img src="/images/werent/like.svg" alt="" />
          <span>({review.likes + Number(liked)})</span>
        </button>
      </CardHeader>
      <CardContent className="review-card-content">
        <p className="review-copy">
          {isLong && !expanded
            ? review.text.slice(0, review.text.indexOf(" easy to style."))
            : review.text}
          {isLong && !expanded && (
            <>
              {" "}
              <button
                type="button"
                className="text-link read-more"
                onClick={() => setExpanded(true)}
              >
                Read more &gt;
              </button>
            </>
          )}
        </p>
        {review.photo && (
          <>
            <button
              type="button"
              className="review-photo"
              aria-label={`Enlarge photo from ${review.name}`}
              onClick={() => modal.current?.showModal()}
            >
              <img
                src={review.photo}
                alt="Black kaftan with gold detailing, uploaded with review"
              />
            </button>
            <dialog
              ref={modal}
              className="photo-dialog"
              aria-label="Review photo"
              onClick={(event) => {
                if (event.target === event.currentTarget)
                  modal.current?.close();
              }}
            >
              <div className="photo-dialog-content">
                <button
                  type="button"
                  className="close-photo"
                  aria-label="Close photo"
                  onClick={() => modal.current?.close()}
                >
                  ×
                </button>
                <div className="enlarged-photo">
                  <img
                    src={review.photo}
                    alt="Black kaftan with gold detailing"
                  />
                  <a
                    href="https://www.fplounge.com/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    source: https://www.fplounge.com/
                  </a>
                </div>
              </div>
            </dialog>
          </>
        )}
        <time dateTime={review.timestamp}>{review.date}</time>
      </CardContent>
    </Card>
  );
}

export function ReviewCount({ productId }: { productId: string }) {
  const { data, isPending, isError } = useReviewSummary(productId);
  return (
    <span role="status" aria-live="polite" aria-atomic="true">
      {data
        ? data.reviewCount === 0
          ? "Be the first to review"
          : `${data.reviewCount} REVIEWS`
        : isPending
          ? "Loading reviews…"
          : isError
            ? "Review count unavailable"
            : "Reviews"}
    </span>
  );
}
