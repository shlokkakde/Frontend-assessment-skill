import { ProductDetailClient } from "@/components/products/ProductDetailClient";

type ProductPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;

  return <ProductDetailClient id={id} />;
}
