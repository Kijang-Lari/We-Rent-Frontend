import { ReviewsPage } from "@/features/reviews/components/reviews-page";
export default async function Page({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  return <ReviewsPage productId={productId} />;
}
