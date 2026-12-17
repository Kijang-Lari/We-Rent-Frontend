export const reviewSummaryKey = (productId: string) =>
  ["review-summary", productId] as const;

// Fungsi berikut menentukan apakah aplikasi menggunakan data mock atau API BE//
export function usesMockReviews() {
  return process.env.NEXT_PUBLIC_USE_MOCK_API !== "false";
}

export function getSummaryUrl(productId: string) {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim().replace(
    /\/+$/,
    "",
  );
  if (!baseUrl) throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured");
  return `${baseUrl}/products/${encodeURIComponent(productId)}/review-summary`;
}

export function getPollingInterval() {
  const interval = Number(
    process.env.NEXT_PUBLIC_POLLING_INTERVAL_MS ?? 10_000,
  );
  return Number.isFinite(interval) && interval > 0 ? interval : 10_000;
}
