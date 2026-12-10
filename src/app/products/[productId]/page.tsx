import { ProductPageView } from "@/features/reviews/components/product-page";
export default async function ProductPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  return <ProductPageView productId={productId} />;
}
