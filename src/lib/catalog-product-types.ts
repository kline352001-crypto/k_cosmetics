export type CatalogProductDetail = {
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
  Brand?: { name: string };
  Category?: { name: string };
};
