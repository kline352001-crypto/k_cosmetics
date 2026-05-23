export type ShippingStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

export interface B2BQuoteRecord {
  id: string;
  title: string;
  content: string;
  status: string;
  productName: string | null;
  brandName: string | null;
  tradeProductId: string | null;
  capacity: string | null;
  requestedQuantity: number | null;
  buyerWhatsApp: string | null;
  requirements: string | null;
  approvedPrice: number | null;
  tradeTerms: string | null;
  feeTerms: string | null;
  adminMemo: string | null;
  invoiceNumber: string | null;
  pdfUrl: string | null;
  validUntil: string | null;
  approvedAt: string | null;
  shippingStatus: ShippingStatus;
  logisticsNote: string | null;
  createdAt: string;
}

export interface AdminProductRecord {
  id: string;
  productName: string;
  price: number;
  stock: number;
  barcode: string | null;
  capacity: string | null;
  weightGrams: number | null;
  description: string | null;
  images?: string[];
  brandId: string;
  categoryId: string;
  brandName?: string;
  categoryName?: string;
  isNewProduct?: boolean;
  isBestSellingInKorea?: boolean;
  msrpKrwToBdt: number | null;
  currentPriceBdt: number | null;
  discountRate: number | null;
  intlShippingFee: number | null;
  customsDuty: number | null;
  localDeliveryFee: number | null;
}

export const SHIPPING_STEPS = ["Ordered", "Preparing", "In Transit", "Delivered"] as const;

export const SHIPPING_STATUS_STEP: Record<ShippingStatus, number> = {
  PENDING: 0,
  PROCESSING: 1,
  SHIPPED: 2,
  DELIVERED: 3,
  CANCELLED: -1,
  REFUNDED: -1,
};

export const SHIPPING_STATUS_LABEL: Record<ShippingStatus, string> = {
  PENDING: "Payment Pending",
  PROCESSING: "Preparing",
  SHIPPED: "In Transit",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};
