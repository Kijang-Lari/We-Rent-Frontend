import { afterEach, describe, expect, it, vi } from "vitest";
import { getReviewSummary } from "./review-summary.service";
import { getPollingInterval } from "./review-summary.config";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
describe("getReviewSummary integration contract", () => {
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
    const data = { productId: "product/123", reviewCount: 0 };
    const fetch = vi
      .fn()
      .mockResolvedValue({ ok: true, json: async () => data });
    vi.stubGlobal("fetch", fetch);
    const signal = new AbortController().signal;
    expect(await getReviewSummary("product/123", signal)).toEqual(data);
    expect(fetch).toHaveBeenCalledWith(
      "https://backend.test/api/products/product%2F123/review-summary",
      expect.objectContaining({
        cache: "no-store",
        signal,
        credentials: "include",
      }),
    );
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
