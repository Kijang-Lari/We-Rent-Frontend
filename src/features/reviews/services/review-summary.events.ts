import type { QueryClient } from "@tanstack/react-query";
import {
  getSummaryUrl,
  reviewSummaryKey,
  usesMockReviews,
} from "./review-summary.config";

type Subscription = { source: EventSource; consumers: number };
const connections = new WeakMap<QueryClient, Map<string, Subscription>>();

// Every component reading the same product shares one stream and one query cache.
export function subscribeToReviewSummary(
  productId: string,
  client: QueryClient,
) {
  if (
    usesMockReviews() ||
    process.env.NEXT_PUBLIC_REALTIME_MODE === "polling" ||
    typeof EventSource === "undefined"
  ) {
    return () => {};
  }
  let products = connections.get(client);
  if (!products) {
    products = new Map();
    connections.set(client, products);
  }
  let subscription = products.get(productId);
  if (!subscription) {
    let source: EventSource;
    try {
      source = new EventSource(`${getSummaryUrl(productId)}/events`, {
        withCredentials:
          process.env.NEXT_PUBLIC_API_WITH_CREDENTIALS === "true",
      });
    } catch {
      // Invalid configuration or an unsupported connection still leaves polling available.
      return () => {};
    }
    const refresh = () => {
      void client.invalidateQueries({
        queryKey: reviewSummaryKey(productId),
        exact: true,
      });
    };
    const onUpdate = (event: MessageEvent<string>) => {
      try {
        const payload: unknown = JSON.parse(event.data);
        if (
          payload &&
          typeof payload === "object" &&
          "productId" in payload &&
          payload.productId === productId
        )
          refresh();
      } catch {
        // A malformed message must not replace the last valid count or break the stream.
      }
    };
    source.addEventListener("review-summary.updated", onUpdate);
    source.addEventListener("message", onUpdate);
    // Reconcile after the first connection and every automatic SSE reconnection.
    source.addEventListener("open", refresh);
    subscription = { source, consumers: 0 };
    products.set(productId, subscription);
  }
  subscription.consumers += 1;
  const current = subscription;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    current.consumers -= 1;
    if (current.consumers === 0) {
      current.source.close();
      products.delete(productId);
    }
  };
}
