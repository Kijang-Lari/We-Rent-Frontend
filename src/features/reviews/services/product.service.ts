import { usesMockReviews } from "./review-summary.config";

export interface Product {
  id: string;
  name: string;
  description: string | null;
  rentalPrice: number;
  rentalDurationDays: number;
  imageUrl: string | null;
}

export async function getProduct(
  id: string,
  signal?: AbortSignal,
): Promise<Product> {
  if (usesMockReviews())
    return {
      id,
      name: "Black Kaftan with Embellishment",
      description: null,
      rentalPrice: 300000,
      rentalDurationDays: 4,
      imageUrl: "/images/werent/product.png",
    };
  const base = process.env.NEXT_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, "");
  if (!base) throw new Error("API base URL is not configured");
  const response = await fetch(`${base}/products/${encodeURIComponent(id)}`, {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
    credentials:
      process.env.NEXT_PUBLIC_API_WITH_CREDENTIALS === "true"
        ? "include"
        : "same-origin",
    signal: signal
      ? AbortSignal.any([signal, AbortSignal.timeout(10000)])
      : AbortSignal.timeout(10000),
  });
  if (!response.ok)
    throw new Error(`Unable to load product (${response.status})`);
  const data = await response.json();
  if (
    !data ||
    data.id !== id ||
    typeof data.name !== "string" ||
    !(data.description === null || typeof data.description === "string") ||
    !Number.isFinite(data.rentalPrice) ||
    data.rentalPrice < 0 ||
    !Number.isSafeInteger(data.rentalDurationDays) ||
    data.rentalDurationDays <= 0 ||
    !(data.imageUrl === null || typeof data.imageUrl === "string")
  ) {
    throw new Error("Invalid product response");
  }
  return data;
}
