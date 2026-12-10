import type { ReviewSummaryResponse } from "../types/review-summary.types";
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
): Promise<ReviewSummaryResponse> {
  if (process.env.NEXT_PUBLIC_USE_MOCK_API !== "false") {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return { ...mockSummary, productId };
  }
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!baseUrl) throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured");
  const response = await fetch(
    `${baseUrl}/products/${encodeURIComponent(productId)}/review-summary`,
    { headers: { Accept: "application/json" } },
  );
  if (!response.ok)
    throw new Error(`Unable to load review summary (${response.status})`);
  return response.json() as Promise<ReviewSummaryResponse>;
}
