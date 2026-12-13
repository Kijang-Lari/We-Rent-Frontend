import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
import { FitSummary } from "./review-ui";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
function show(counts: number[], overallFit: string | null) {
  vi.stubEnv("NEXT_PUBLIC_USE_MOCK_API", "false");
  vi.stubEnv("NEXT_PUBLIC_REALTIME_MODE", "polling");
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "/api/backend");
  const totalResponses = counts.reduce((a, b) => a + b, 0);
  const keys = ["RUNS_SMALL", "TRUE_TO_SIZE", "RUNS_LARGE"];
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        productId: "p",
        reviewCount: totalResponses + 1,
        fitSummary: {
          totalResponses,
          overallFit,
          distribution: Object.fromEntries(
            keys.map((key, i) => [
              key,
              {
                count: counts[i],
                percentage: totalResponses
                  ? Math.round((counts[i] / totalResponses) * 10000) / 100
                  : 0,
              },
            ]),
          ),
        },
      }),
    }),
  );
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  render(
    <QueryClientProvider client={client}>
      <FitSummary productId="p" preview />
    </QueryClientProvider>,
  );
}
it.each([
  [[3, 1, 1], "RUNS_SMALL", "Runs small"],
  [[1, 3, 1], "TRUE_TO_SIZE", "True to size"],
  [[1, 1, 3], "RUNS_LARGE", "Runs large"],
  [[2, 2, 1], "MIXED", "Mixed fit"],
  [[1, 4, 1], "TRUE_TO_SIZE", "True to size"],
] as const)(
  "renders backend fitting %s as %s",
  async (counts, overall, label) => {
    show([...counts], overall);
    await screen.findByRole("group", { name: "Fit distribution" });
    expect(screen.getByText(label, { selector: "strong" })).toBeInTheDocument();
    const total = counts.reduce((a: number, b) => a + b, 0);
    screen.getAllByRole("meter").forEach((meter, i) => {
      const percent = Math.round((counts[i] / total) * 10000) / 100;
      expect(meter).toHaveAttribute("aria-valuenow", String(percent));
      expect(meter.firstChild).toHaveStyle({ width: `${percent}%` });
    });
    expect(screen.queryByAltText("3.8 out of 5 stars")).not.toBeInTheDocument();
  },
);
it("offers support without a graph when backend has no fitting answers", async () => {
  show([0, 0, 0], null);
  await screen.findByRole("button", { name: "Contact customer support" });
  expect(screen.queryByRole("meter")).not.toBeInTheDocument();
});
it("preserves review count and offers support for inconsistent fitting", async () => {
  show([3, 1, 1], "RUNS_LARGE");
  await screen.findByText("Fit information is currently unavailable.");
  expect(
    screen.getByRole("heading", { name: "REVIEWS (6)" }),
  ).toBeInTheDocument();
  expect(screen.queryByRole("meter")).not.toBeInTheDocument();
});
