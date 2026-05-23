import type { ProductPricingFields } from "@/lib/product-pricing";

export type CatalogProductDetail = ProductPricingFields & {
  id: string;
  productName: string;
  price: number;
  discountPrice?: number | null;
  wholesalePrice?: number | null;
  description?: string | null;
  images?: string[];
  capacity?: string | null;
  weightGrams?: number | null;
  barcode?: string | null;
  stock?: number;
  rating?: number;
  isNewProduct?: boolean;
  isBestSellingInKorea?: boolean;
  Brand?: { name: string };
  Category?: { name: string };
};
