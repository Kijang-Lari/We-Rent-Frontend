import type {
  OverallFit,
  ReviewSummaryResponse,
} from "../types/review-summary.types";

const categories = ["RUNS_SMALL", "TRUE_TO_SIZE", "RUNS_LARGE"] as const;

// Use the most frequent response; tied leaders represent mixed feedback.
export function calculateOverallFit(counts: number[]): OverallFit {
  const highest = Math.max(...counts);
  if (highest === 0) return null;
  const leaders = counts.flatMap((count, index) =>
    count === highest ? [categories[index]] : [],
  );
  return leaders.length === 1 ? leaders[0] : "MIXED";
}

export function isReviewSummary(
  value: unknown,
  productId: string,
): value is ReviewSummaryResponse {
  if (!value || typeof value !== "object") return false;
  const data = value as ReviewSummaryResponse;
  if (
    (data.productId !== undefined && data.productId !== productId) ||
    !Number.isSafeInteger(data.reviewCount) ||
    data.reviewCount < 0
  )
    return false;
  const fit = data.fitSummary;
  if (fit == null) return true;
  if (
    !fit ||
    !Number.isSafeInteger(fit.totalResponses) ||
    fit.totalResponses < 0 ||
    fit.totalResponses > data.reviewCount
  )
    return false;
  const rows = [
    fit.distribution?.runsSmall,
    fit.distribution?.trueToSize,
    fit.distribution?.runsLarge,
  ];
  if (
    !rows.every(
      (row) =>
        row &&
        Number.isSafeInteger(row.count) &&
        row.count >= 0 &&
        Number.isFinite(row.percentage) &&
        row.percentage >= 0 &&
        row.percentage <= 100,
    )
  )
    return false;
  const counts = rows.map((row) => row.count);
  if (counts.reduce((sum, count) => sum + count, 0) !== fit.totalResponses)
    return false;
  if (fit.overallFit !== calculateOverallFit(counts)) return false;
  return rows.every(
    (row) =>
      Math.abs(
        row.percentage -
          (fit.totalResponses ? (row.count / fit.totalResponses) * 100 : 0),
      ) <= 0.51,
  );
}
