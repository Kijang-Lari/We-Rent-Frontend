import { describe, expect, it } from "vitest";
import { calculateOverallFit, isReviewSummary } from "./fit-summary";

describe("fit aggregation contract", () => {
  it.each([
    [[0, 0, 0], null],
    [[4, 1, 0], "RUNS_SMALL"],
    [[1, 4, 0], "TRUE_TO_SIZE"],
    [[0, 1, 4], "RUNS_LARGE"],
    [[3, 3, 0], "MIXED"],
    [[2, 2, 2], "MIXED"],
  ])("classifies %j as %s", (counts, expected) => {
    expect(calculateOverallFit(counts as number[])).toBe(expected);
  });
  const valid = {
    productId: "p",
    reviewCount: 4,
    fitSummary: {
      totalResponses: 3,
      overallFit: "TRUE_TO_SIZE",
      distribution: {
        runsSmall: { count: 1, percentage: 33.33 },
        trueToSize: { count: 2, percentage: 66.67 },
        runsLarge: { count: 0, percentage: 0 },
      },
    },
  };
  it("accepts rounded percentages and reviews without fit answers", () => {
    expect(isReviewSummary(valid, "p")).toBe(true);
  });
  it.each([
    null,
    undefined,
    {},

    { ...valid, fitSummary: { ...valid.fitSummary, totalResponses: 4 } },
    { ...valid, fitSummary: { ...valid.fitSummary, overallFit: "RUNS_SMALL" } },
    {
      ...valid,
      fitSummary: {
        ...valid.fitSummary,
        distribution: {
          ...valid.fitSummary.distribution,
          runsSmall: { count: 1, percentage: 90 },
        },
      },
    },
  ])("rejects malformed or inconsistent aggregates: %j", (value) => {
    expect(isReviewSummary(value, "p")).toBe(false);
  });
});
