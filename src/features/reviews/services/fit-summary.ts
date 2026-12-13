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

// Backend enum keys map to the UI model without recalculating its aggregates.
export function normalizeReviewSummary(
  value: Record<string, unknown>,
  productId: string,
): ReviewSummaryResponse | null {
  if (isReviewSummary(value, productId)) return value;
  const fit = value.fitSummary;
  if (!fit || typeof fit !== "object") return null;
  const raw = fit as Record<string, unknown>;
  if (!raw.distribution || typeof raw.distribution !== "object") return null;
  const distribution = raw.distribution as Record<string, unknown>;
  const item = (key: string) => {
    const entry = distribution[key];
    // Older backend versions used numeric zeros for the empty placeholder.
    return raw.totalResponses === 0 && entry === 0
      ? { count: 0, percentage: 0 }
      : entry;
  };
  const normalized = {
    ...value,
    fitSummary: {
      ...raw,
      distribution: {
        runsSmall: item("RUNS_SMALL"),
        trueToSize: item("TRUE_TO_SIZE"),
        runsLarge: item("RUNS_LARGE"),
      },
    },
  };
  return isReviewSummary(normalized, productId) ? normalized : null;
}
