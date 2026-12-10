import { describe, expect, it } from "vitest";
import { getReviewSummary } from "./review-summary.service";

describe("getReviewSummary", () => {
  it("returns the aggregate review-summary contract in mock mode", async () => {
    const summary = await getReviewSummary("product-123");

    expect(summary.productId).toBe("product-123");
    expect(summary.reviewCount).toBeTypeOf("number");
    expect(summary.fitSummary.distribution.trueToSize.percentage).toBeTypeOf(
      "number",
    );
  });
});
