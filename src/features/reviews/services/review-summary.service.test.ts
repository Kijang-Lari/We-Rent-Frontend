import { afterEach, describe, expect, it, vi } from "vitest";
import { getReviewSummary } from "./review-summary.service";
import { getPollingInterval } from "./review-summary.config";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
describe("getReviewSummary integration contract", () => {
  it("accepts the current backend fitting placeholder without blocking the review count", async () => {
    vi.stubEnv("NEXT_PUBLIC_USE_MOCK_API", "false");
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://localhost:3002");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          reviewCount: 6,
          fitSummary: {
            totalResponses: 0,
            overallFit: null,
            distribution: { RUNS_SMALL: 0, TRUE_TO_SIZE: 0, RUNS_LARGE: 0 },
          },
        }),
      }),
    );
    await expect(
      getReviewSummary("00000000-0000-4000-a000-000000000002"),
    ).resolves.toMatchObject({
      reviewCount: 6,
      fitSummary: {
        totalResponses: 0,
        overallFit: null,
        distribution: { runsSmall: { count: 0, percentage: 0 } },
      },
    });
  });

  it.each([0, 7])(
    "accepts count %s without fitting or product ID",
    async (reviewCount) => {
      vi.stubEnv("NEXT_PUBLIC_USE_MOCK_API", "false");
      vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://localhost:3002");
      vi.stubGlobal(
        "fetch",
        vi
          .fn()
          .mockResolvedValue({ ok: true, json: async () => ({ reviewCount }) }),
      );
      await expect(getReviewSummary("product-123")).resolves.toEqual({
        reviewCount,
      });
    },
  );

  it("returns aggregate mock data without requesting the backend", async () => {
    vi.stubEnv("NEXT_PUBLIC_USE_MOCK_API", "true");
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const summary = await getReviewSummary("product-123");
    expect(summary.productId).toBe("product-123");
    expect(summary.reviewCount).toBeTypeOf("number");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("requests an uncached, cancellable backend aggregate and accepts zero", async () => {
    vi.stubEnv("NEXT_PUBLIC_USE_MOCK_API", "false");
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://backend.test/api/");
    vi.stubEnv("NEXT_PUBLIC_API_WITH_CREDENTIALS", "true");
    const data = {
      productId: "product/123",
      reviewCount: 0,
      fitSummary: {
        totalResponses: 0,
        overallFit: null,
        distribution: {
          runsSmall: { count: 0, percentage: 0 },
          trueToSize: { count: 0, percentage: 0 },
          runsLarge: { count: 0, percentage: 0 },
        },
      },
    };
    const fetch = vi
      .fn()
      .mockResolvedValue({ ok: true, json: async () => data });
    vi.stubGlobal("fetch", fetch);
    const controller = new AbortController();
    const signal = controller.signal;
    expect(await getReviewSummary("product/123", signal)).toEqual(data);
    expect(fetch).toHaveBeenCalledWith(
      "https://backend.test/api/products/product%2F123/review-summary",
      expect.objectContaining({
        method: "GET",
        cache: "no-store",
        signal: expect.any(AbortSignal),
        credentials: "include",
      }),
    );
    const requestSignal = fetch.mock.calls[0][1].signal as AbortSignal;
    expect(requestSignal.aborted).toBe(false);
    controller.abort();
    expect(requestSignal.aborted).toBe(true);
  });
  it("rejects failed requests instead of inventing a zero count", async () => {
    vi.stubEnv("NEXT_PUBLIC_USE_MOCK_API", "false");
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://backend.test");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 503 }),
    );
    await expect(getReviewSummary("product-123")).rejects.toThrow("503");
  });
  it.each([-1, 1.5, "24", null])(
    "rejects an invalid backend count: %s",
    async (reviewCount) => {
      vi.stubEnv("NEXT_PUBLIC_USE_MOCK_API", "false");
      vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://backend.test");
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: true,
          json: async () => ({ productId: "product-123", reviewCount }),
        }),
      );
      await expect(getReviewSummary("product-123")).rejects.toThrow(
        "Invalid review summary",
      );
    },
  );
  it.each(["0", "-5", "NaN"])(
    "uses a safe fallback polling interval for %s",
    (value) => {
      vi.stubEnv("NEXT_PUBLIC_POLLING_INTERVAL_MS", value);
      expect(getPollingInterval()).toBe(10000);
    },
  );
});
