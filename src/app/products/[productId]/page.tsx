export default async function ProductPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  await params;
  return null;
}
