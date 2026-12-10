import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ProductReviewLink,
  ProductReviews,
} from "../components/product-reviews";
import { getReviewSummary } from "../services/review-summary.service";
import type { ReviewSummaryResponse } from "../types/review-summary.types";
import { useReviewSummary } from "./use-review-summary";

vi.mock("../services/review-summary.service", () => ({
  getReviewSummary: vi.fn(),
}));
const getSummary = vi.mocked(getReviewSummary);
const summary = (reviewCount: number): ReviewSummaryResponse => ({
  productId: "product-123",
  reviewCount,
  fitSummary: {
    totalResponses: 0,
    overallFit: null,
    distribution: {
      runsSmall: { count: 0, percentage: 0 },
      trueToSize: { count: 0, percentage: 0 },
      runsLarge: { count: 0, percentage: 0 },
    },
  },
});
class MockEventSource extends EventTarget {
  static instances: MockEventSource[] = [];
  close = vi.fn();
  constructor(
    public url: string,
    public options: EventSourceInit,
  ) {
    super();
    MockEventSource.instances.push(this);
  }
  update(productId = "product-123") {
    this.dispatchEvent(
      new MessageEvent("review-summary.updated", {
        data: JSON.stringify({ productId }),
      }),
    );
  }
}
let client: QueryClient;
function renderProduct() {
  return render(
    <QueryClientProvider client={client}>
      <ProductReviewLink productId="product-123" />
      <ProductReviews productId="product-123" />
    </QueryClientProvider>,
  );
}
beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_USE_MOCK_API", "false");
  vi.stubEnv("NEXT_PUBLIC_REALTIME_MODE", "sse");
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://backend.test/api/");
  vi.stubEnv("NEXT_PUBLIC_POLLING_INTERVAL_MS", "10000");
  vi.stubGlobal("EventSource", MockEventSource);
  MockEventSource.instances = [];
  getSummary.mockReset();
  getSummary.mockResolvedValue(summary(24));
  client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
});
afterEach(() => {
  cleanup();
  client.clear();
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("review count acceptance criteria", () => {
  it("shares one SSE stream, refreshes all count locations, and does not double-count repeated events", async () => {
    renderProduct();
    await screen.findByText("24 REVIEWS");
    expect(
      screen.getByRole("heading", { name: "REVIEWS (24)" }),
    ).toBeInTheDocument();
    expect(MockEventSource.instances).toHaveLength(1);
    const source = MockEventSource.instances[0];
    expect(source.url).toBe(
      "https://backend.test/api/products/product-123/review-summary/events",
    );
    getSummary.mockResolvedValue(summary(25));
    act(() => source.update());
    await screen.findByText("25 REVIEWS");
    expect(
      screen.getByRole("heading", { name: "REVIEWS (25)" }),
    ).toBeInTheDocument();
    act(() => source.update());
    await waitFor(() => expect(getSummary).toHaveBeenCalledTimes(3));
    expect(screen.queryByText("26 REVIEWS")).not.toBeInTheDocument();
    expect(screen.getByText("25 REVIEWS")).toBeInTheDocument();
  });
  it("ignores malformed and other-product events; reconciles on reconnection and closes on unmount", async () => {
    const view = renderProduct();
    await screen.findByText("24 REVIEWS");
    const source = MockEventSource.instances[0];
    act(() => {
      source.update("different-product");
      source.dispatchEvent(new MessageEvent("message", { data: "not json" }));
    });
    expect(getSummary).toHaveBeenCalledTimes(1);
    getSummary.mockResolvedValue(summary(26));
    act(() => source.dispatchEvent(new Event("open")));
    await screen.findByText("26 REVIEWS");
    view.unmount();
    expect(source.close).toHaveBeenCalledTimes(1);
  });
  it("shows the required zero-review message and removes fake rating and preview when count becomes zero", async () => {
    renderProduct();
    await screen.findByText("24 REVIEWS");
    getSummary.mockResolvedValue(summary(0));
    act(() => MockEventSource.instances[0].update());
    await screen.findByRole("heading", { name: "REVIEWS (0)" });
    expect(screen.getAllByText("Be the first to review")).toHaveLength(2);
    expect(screen.queryByAltText("3.8 out of 5 stars")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Review by Fatih")).not.toBeInTheDocument();
    expect(screen.queryByRole("meter")).not.toBeInTheDocument();
    getSummary.mockResolvedValue(summary(1));
    act(() => MockEventSource.instances[0].update());
    await screen.findByText("1 REVIEWS");
    expect(
      screen.queryByText("Be the first to review"),
    ).not.toBeInTheDocument();
  });
  it("shows loading, error and retry without claiming zero reviews", async () => {
    getSummary.mockRejectedValue(new Error("Network unavailable"));
    renderProduct();
    expect(screen.getByText("Loading reviews…")).toBeInTheDocument();
    await screen.findByText("Review count unavailable");
    expect(
      screen.queryByText("Be the first to review"),
    ).not.toBeInTheDocument();
    getSummary.mockResolvedValue(summary(24));
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await screen.findByText("24 REVIEWS");
  });
  it("keeps the last known count when a background refresh fails", async () => {
    renderProduct();
    await screen.findByText("24 REVIEWS");
    getSummary.mockRejectedValue(new Error("Offline"));
    act(() => MockEventSource.instances[0].update());
    await screen.findByText("Review updates unavailable.");
    expect(screen.getByText("24 REVIEWS")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "REVIEWS (24)" }),
    ).toBeInTheDocument();
  });
  it("closes the old product subscription when the product changes", async () => {
    function Consumer({ id }: { id: string }) {
      useReviewSummary(id);
      return null;
    }
    const wrap = (id: string) => (
      <QueryClientProvider client={client}>
        <Consumer id={id} />
      </QueryClientProvider>
    );
    const view = render(wrap("product-123"));
    const source = MockEventSource.instances[0];
    view.rerender(wrap("product-456"));
    expect(source.close).toHaveBeenCalledTimes(1);
    expect(MockEventSource.instances[1].url).toContain("/product-456/");
  });
  it("polls even if EventSource is unavailable", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("EventSource", undefined);
    vi.stubEnv("NEXT_PUBLIC_POLLING_INTERVAL_MS", "1000");
    function Consumer() {
      const { data } = useReviewSummary("product-123");
      return <span>{data?.reviewCount}</span>;
    }
    render(
      <QueryClientProvider client={client}>
        <Consumer />
      </QueryClientProvider>,
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(50);
    });
    expect(screen.getByText("24")).toBeInTheDocument();
    getSummary.mockResolvedValue(summary(27));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1100);
    });
    expect(screen.getByText("27")).toBeInTheDocument();
  });
  it("hides the mock preview when a zero count replaces a positive count", async () => {
    vi.stubEnv("NEXT_PUBLIC_USE_MOCK_API", "true");
    renderProduct();
    await screen.findByLabelText("Review by Fatih");
    getSummary.mockResolvedValue(summary(0));
    await act(async () => {
      await client.invalidateQueries({
        queryKey: ["review-summary", "product-123"],
      });
    });
    await screen.findByRole("heading", { name: "REVIEWS (0)" });
    expect(screen.queryByLabelText("Review by Fatih")).not.toBeInTheDocument();
    expect(screen.queryByAltText("3.8 out of 5 stars")).not.toBeInTheDocument();
    expect(screen.getAllByText("Be the first to review")).toHaveLength(2);
  });

  it("does not open a backend stream in mock or explicit polling mode", async () => {
    vi.stubEnv("NEXT_PUBLIC_REALTIME_MODE", "polling");
    const view = renderProduct();
    await screen.findByText("24 REVIEWS");
    expect(MockEventSource.instances).toHaveLength(0);
    view.unmount();
    vi.stubEnv("NEXT_PUBLIC_REALTIME_MODE", "sse");
    vi.stubEnv("NEXT_PUBLIC_USE_MOCK_API", "true");
    renderProduct();
    await screen.findByText("24 REVIEWS");
    expect(MockEventSource.instances).toHaveLength(0);
  });
});
