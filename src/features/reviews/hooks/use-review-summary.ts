"use client";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getReviewSummary } from "../services/review-summary.service";
import {
  getPollingInterval,
  reviewSummaryKey,
} from "../services/review-summary.config";
import { subscribeToReviewSummary } from "../services/review-summary.events";

export function useReviewSummary(productId: string) {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: reviewSummaryKey(productId),
    queryFn: ({ signal }) => getReviewSummary(productId, signal),
    enabled: Boolean(productId),
    retry: false,
    refetchInterval: getPollingInterval(),
    refetchOnReconnect: "always",
    refetchOnWindowFocus: "always",
  });
  useEffect(() => {
    if (!productId) return;
    return subscribeToReviewSummary(productId, client);
  }, [productId, client]);
  return query;
}
