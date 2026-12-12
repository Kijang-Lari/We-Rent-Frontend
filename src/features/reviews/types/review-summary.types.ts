export type OverallFit =
  "RUNS_SMALL" | "TRUE_TO_SIZE" | "RUNS_LARGE" | "MIXED" | null;
export interface FitDistributionItem {
  count: number;
  percentage: number;
}
export interface ReviewSummaryResponse {
  productId?: string;
  reviewCount: number;
  fitSummary?: {
    totalResponses: number;
    overallFit: OverallFit;
    distribution: {
      runsSmall: FitDistributionItem;
      trueToSize: FitDistributionItem;
      runsLarge: FitDistributionItem;
    };
  } | null;
}
