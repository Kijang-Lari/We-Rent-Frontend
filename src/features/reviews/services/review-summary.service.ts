import type { ReviewSummaryResponse } from "../types/review-summary.types";
import { getSummaryUrl, usesMockReviews } from "./review-summary.config";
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
    headers: { Accept: "application/json" },
    cache: "no-store",
    credentials:
      process.env.NEXT_PUBLIC_API_WITH_CREDENTIALS === "true"
        ? "include"
        : "same-origin",
    signal,
  });
  if (!response.ok)
    throw new Error(`Unable to load review summary (${response.status})`);
  const data = (await response.json()) as ReviewSummaryResponse;
  if (
    data.productId !== productId ||
    !Number.isSafeInteger(data.reviewCount) ||
    data.reviewCount < 0
  ) {
    throw new Error("Invalid review summary response");
  }
  return data;
}
