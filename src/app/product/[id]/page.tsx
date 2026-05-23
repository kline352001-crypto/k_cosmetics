import { notFound } from "next/navigation";
import { getProductById } from "@/app/actions";
import { ProductDetailView } from "@/components/product-detail-view";
import type { CatalogProductDetail } from "@/lib/catalog-product-types";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();
  return (
    <ProductDetailView
      productId={id}
      initialProduct={product as CatalogProductDetail}
    />
  );
}
