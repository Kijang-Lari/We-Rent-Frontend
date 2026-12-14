import { act, cleanup, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useReviewSummary } from "./use-review-summary";
import { getReviewSummary } from "../services/review-summary.service";
import type { ReviewSummaryResponse } from "../types/review-summary.types";

vi.mock("../services/review-summary.service", () => ({
  getReviewSummary: vi.fn(),
}));
const fetchSummary = vi.mocked(getReviewSummary);
let client: QueryClient;
const summary = (productId: string, count: number): ReviewSummaryResponse => ({
  productId,
  reviewCount: count,
  fitSummary: {
    totalResponses: count,
    overallFit: "TRUE_TO_SIZE",
    distribution: {
      runsSmall: { count: 0, percentage: 0 },
      trueToSize: { count, percentage: 100 },
      runsLarge: { count: 0, percentage: 0 },
    },
  },
});
function wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}
beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv("NEXT_PUBLIC_REALTIME_MODE", "polling");
  vi.stubEnv("NEXT_PUBLIC_USE_MOCK_API", "false");
  vi.stubEnv("NEXT_PUBLIC_POLLING_INTERVAL_MS", "1000");
  fetchSummary.mockReset();
  fetchSummary.mockImplementation(async (id) => summary(id, 6));
  client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
});
afterEach(() => {
  cleanup();
  client.clear();
  vi.useRealTimers();
  vi.unstubAllEnvs();
});
it("fetches on the configured interval and replaces count and fitting without duplicate counting", async () => {
  const { result } = renderHook(() => useReviewSummary("p1"), { wrapper });
  await advance(10);
  expect(result.current.data?.reviewCount).toBe(6);
  await advance(980);
  expect(fetchSummary).toHaveBeenCalledTimes(1);
  fetchSummary.mockResolvedValue(summary("p1", 7));
  await advance(30);
  expect(fetchSummary).toHaveBeenCalledTimes(2);
  expect(result.current.data?.reviewCount).toBe(7);
  expect(result.current.data?.fitSummary?.totalResponses).toBe(7);
  await advance(1000);
  expect(fetchSummary).toHaveBeenCalledTimes(3);
  expect(result.current.data?.reviewCount).toBe(7);
});
it("stops polling the previous product and uses the new product after switching", async () => {
  fetchSummary.mockImplementation(async (id) =>
    summary(id, id === "p1" ? 6 : 3),
  );
  const { result, rerender } = renderHook(({ id }) => useReviewSummary(id), {
    wrapper,
    initialProps: { id: "p1" },
  });
  await advance(10);
  rerender({ id: "p2" });
  await advance(10);
  expect(result.current.data?.productId).toBe("p2");
  expect(result.current.data?.reviewCount).toBe(3);
  fetchSummary.mockClear();
  await advance(2100);
  expect(fetchSummary).toHaveBeenCalled();
  expect(fetchSummary.mock.calls.every(([id]) => id === "p2")).toBe(true);
});
it("keeps polling while one consumer remains and stops after the last consumer unmounts", async () => {
  const first = renderHook(() => useReviewSummary("p1"), { wrapper });
  const second = renderHook(() => useReviewSummary("p1"), { wrapper });
  await advance(10);
  first.unmount();
  fetchSummary.mockClear();
  await advance(1100);
  expect(fetchSummary).toHaveBeenCalled();
  second.unmount();
  fetchSummary.mockClear();
  await advance(3100);
  expect(fetchSummary).not.toHaveBeenCalled();
});
it("preserves the last aggregate on failure and recovers on a later polling request", async () => {
  const { result } = renderHook(() => useReviewSummary("p1"), { wrapper });
  await advance(10);
  fetchSummary.mockRejectedValue(new Error("Offline"));
  await advance(1100);
  expect(result.current.isError).toBe(true);
  expect(result.current.data?.reviewCount).toBe(6);
  expect(result.current.data?.fitSummary?.totalResponses).toBe(6);
  fetchSummary.mockResolvedValue(summary("p1", 7));
  await advance(1100);
  expect(result.current.isError).toBe(false);
  expect(result.current.data?.reviewCount).toBe(7);
});
