/** KRW (Korea) + Taka (Bangladesh) pricing — no USD on storefront */

export type ProductPricingFields = {
  /** Korea consumer / list price (KRW) — shown alongside Taka MSRP */
  price?: number | string | null;
  /** Korea MSRP equivalent in Taka (TK), parallel to KRW MSRP */
  msrpKrwToBdt?: number | null;
  /** Product price in Taka (물품가격, TK only) */
  currentPriceBdt?: number | null;
  discountRate?: number | null;
  intlShippingFee?: number | null;
  customsDuty?: number | null;
  localDeliveryFee?: number | null;
};

export type ProductPricingDisplay = {
  hasTakaPricing: boolean;
  msrpKrw: number;
  msrpTaka: number;
  currentPriceTaka: number;
  discountPercent: number;
  intlShipping: number;
  customsDuty: number;
  localDelivery: number;
  totalLandedPrice: number;
};

export function formatKrw(amount: number): string {
  const n = Number(amount);
  if (!Number.isFinite(n)) return "₩—";
  return `₩${n.toLocaleString("ko-KR")}`;
}

export function formatTaka(amount: number): string {
  const n = Number(amount);
  if (!Number.isFinite(n)) return "৳—";
  const formatted = n.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return `৳${formatted}`;
}

/** @deprecated use formatTaka */
export const formatBdt = formatTaka;

export function computeTotalLandedPrice(fields: ProductPricingFields): number {
  const base = fields.currentPriceBdt ?? 0;
  const intl = fields.intlShippingFee ?? 0;
  const customs = fields.customsDuty ?? 0;
  const local = fields.localDeliveryFee ?? 0;
  return roundMoney(base + intl + customs + local);
}

function roundMoney(n: number): number {
  return Math.round(n * 100) / 100;
}

export function resolveDiscountPercent(
  msrpTaka: number,
  currentTaka: number,
  storedRate?: number | null
): number {
  if (storedRate != null && storedRate > 0) {
    return roundMoney(storedRate);
  }
  if (msrpTaka > 0 && currentTaka > 0 && currentTaka < msrpTaka) {
    return roundMoney((1 - currentTaka / msrpTaka) * 100);
  }
  return 0;
}

export function buildProductPricingDisplay(
  product: ProductPricingFields
): ProductPricingDisplay | null {
  const msrpTaka = product.msrpKrwToBdt ?? 0;
  const currentTaka = product.currentPriceBdt ?? 0;
  const msrpKrw = Number(product.price) || 0;

  if (msrpTaka <= 0 && currentTaka <= 0) {
    return null;
  }

  const resolvedMsrpTaka = msrpTaka > 0 ? msrpTaka : currentTaka;
  const resolvedCurrent = currentTaka > 0 ? currentTaka : resolvedMsrpTaka;

  return {
    hasTakaPricing: true,
    msrpKrw: msrpKrw > 0 ? msrpKrw : 0,
    msrpTaka: resolvedMsrpTaka,
    currentPriceTaka: resolvedCurrent,
    discountPercent: resolveDiscountPercent(
      resolvedMsrpTaka,
      resolvedCurrent,
      product.discountRate
    ),
    intlShipping: product.intlShippingFee ?? 0,
    customsDuty: product.customsDuty ?? 0,
    localDelivery: product.localDeliveryFee ?? 0,
    totalLandedPrice: computeTotalLandedPrice({
      currentPriceBdt: resolvedCurrent,
      intlShippingFee: product.intlShippingFee,
      customsDuty: product.customsDuty,
      localDeliveryFee: product.localDeliveryFee,
    }),
  };
}
