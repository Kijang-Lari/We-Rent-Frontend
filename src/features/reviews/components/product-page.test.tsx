import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
import { ProductPageView } from "./product-page";
import { getProduct } from "../services/product.service";

vi.mock("../services/product.service", () => ({ getProduct: vi.fn() }));
vi.mock("./product-reviews", () => ({
  ProductReviewLink: () => null,
  ProductReviews: () => null,
}));
const product = {
  id: "p",
  name: "Blush Pink Ruffle Kaftan",
  description: "Pink kaftan",
  imageUrl: "https://images.example.com/pink.jpg",
  rentalPrice: 250000,
  rentalDurationDays: 3,
};
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  vi.unstubAllEnvs();
});
function show() {
  vi.stubEnv("NEXT_PUBLIC_USE_MOCK_API", "false");
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  render(
    <QueryClientProvider client={client}>
      <ProductPageView productId="p" />
    </QueryClientProvider>,
  );
}
it("shows API product fields and handles a failed product image", async () => {
  vi.mocked(getProduct).mockResolvedValue(product);
  show();
  expect(screen.getByText("Loading product…")).toBeInTheDocument();
  await screen.findByRole("heading", { name: product.name });
  const img = screen.getByAltText(product.name);
  expect(img).toHaveAttribute("src", product.imageUrl);
  expect(screen.getByText(product.description)).toBeInTheDocument();
  expect(screen.getByText(/250\.000\/3 Day/)).toBeInTheDocument();
  expect(screen.queryByText("SILK")).not.toBeInTheDocument();
  fireEvent.error(img);
  expect(screen.getByText("Product image unavailable.")).toBeInTheDocument();
});
it("offers retry after a failed product request", async () => {
  vi.mocked(getProduct).mockRejectedValue(new Error("Offline"));
  show();
  await screen.findByRole("alert");
  vi.mocked(getProduct).mockResolvedValue(product);
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  await screen.findByRole("heading", { name: product.name });
});
