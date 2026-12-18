import type { ReviewSummaryResponse } from "../types/review-summary.types";
import { getSummaryUrl, usesMockReviews } from "./review-summary.config";
import { isReviewSummary, normalizeReviewSummary } from "./fit-summary";

export type FitFeedback = "RUNS_SMALL" | "TRUE_TO_SIZE" | "RUNS_LARGE";

export async function submitReview(
  productId: string,
  fitFeedback: FitFeedback,
): Promise<void> {
  const response = await fetch(
    `/api/backend/products/${encodeURIComponent(productId)}/reviews`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ fitFeedback }),
    },
  );
  if (!response.ok) throw new Error(`Unable to submit review (${response.status})`);
}
const mockSummary: ReviewSummaryResponse = {
  productId: "product-123",
  reviewCount: 24,
  fitSummary: {
    totalResponses: 20,
    overallFit: "TRUE_TO_SIZE",
    distribution: {
      runsSmall: { count: 3, percentage: 15 },
      trueToSize: { count: 14, percentage: 70 },
      runsLarge: { count: 3, percentage: 15 },
    },
  },
};
export async function getReviewSummary(
  productId: string,
  signal?: AbortSignal,
): Promise<ReviewSummaryResponse> {
  if (usesMockReviews()) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return { ...mockSummary, productId };
  }
  const response = await fetch(getSummaryUrl(productId), {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
    credentials:
      process.env.NEXT_PUBLIC_API_WITH_CREDENTIALS === "true"
        ? "include"
        : "same-origin",
    signal: signal
      ? AbortSignal.any([signal, AbortSignal.timeout(10_000)])
      : AbortSignal.timeout(10_000),
  });
  if (!response.ok)
    throw new Error(`Unable to load review summary (${response.status})`);
  const data: unknown = await response.json();
  if (!data || typeof data !== "object") {
    throw new Error("Invalid review summary response");
  }
  const payload = data as Record<string, unknown>;
  const countSummary = {
    productId: payload.productId,
    reviewCount: payload.reviewCount,
  };
  if (!isReviewSummary(countSummary, productId)) {
    throw new Error("Invalid review summary response");
  }
  // Invalid fitting must not discard a valid review count.
  return normalizeReviewSummary(payload, productId) ?? countSummary;
}
