"use client";
import { useQuery } from "@tanstack/react-query";
import { getReviewSummary } from "../services/review-summary.service";
const pollingInterval = Number(
  process.env.NEXT_PUBLIC_POLLING_INTERVAL_MS ?? 10_000,
);
export function useReviewSummary(productId: string) {
  return useQuery({
    queryKey: ["review-summary", productId],
    queryFn: () => getReviewSummary(productId),
    refetchInterval: Number.isFinite(pollingInterval)
      ? pollingInterval
      : 10_000,
  });
}
