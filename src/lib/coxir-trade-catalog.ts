/**
 * coxir_EX7_KR_260508.pdf 기반 무역 카탈로그
 * - Barcode(EAN) = 시스템 내부 productId (tradeProductId)
 * - Product Line 필드는 실무 미사용 → 전면 제외
 */

export interface CoxirTradeProduct {
  /** Barcode(EAN) — 무역 productId */
  productId: string;
  productName: string;
  capacity: string;
  retailPriceUsd: number;
  exwPriceKrw: number;
}

export const COXIR_TRADE_CATALOG: CoxirTradeProduct[] = [
  { productId: "8809080826119", productName: "Greentea Clear Emulsion", capacity: "100ml", retailPriceUsd: 19.5, exwPriceKrw: 8000 },
  { productId: "8809080824566", productName: "Moisture Light Daily UV Sunscreen", capacity: "50ml", retailPriceUsd: 21.0, exwPriceKrw: 8000 },
  { productId: "8809080826126", productName: "Intensive EGF Peptides Toner", capacity: "150ml", retailPriceUsd: 19.0, exwPriceKrw: 7500 },
  { productId: "8809080826133", productName: "Intensive EGF Peptide Emulsion", capacity: "100ml", retailPriceUsd: 19.5, exwPriceKrw: 8000 },
  { productId: "8809080826140", productName: "Intensive EGF Peptides Serum", capacity: "50ml", retailPriceUsd: 21.0, exwPriceKrw: 8200 },
  { productId: "8809080826157", productName: "Intensive EGF Peptides Cream", capacity: "50ml", retailPriceUsd: 22.0, exwPriceKrw: 8500 },
  { productId: "8809080826164", productName: "Intensive EGF Peptides Cream Maskpack", capacity: "80ml", retailPriceUsd: 19.5, exwPriceKrw: 8000 },
  { productId: "8809080826171", productName: "Black Snail Collagen Toner", capacity: "150ml", retailPriceUsd: 19.0, exwPriceKrw: 7500 },
  { productId: "8809080826188", productName: "Black Snail Collagen Emulsion", capacity: "100ml", retailPriceUsd: 19.5, exwPriceKrw: 8000 },
  { productId: "8809080826195", productName: "Black Snail Collagen Serum", capacity: "50ml", retailPriceUsd: 21.0, exwPriceKrw: 8200 },
  { productId: "8809080826317", productName: "Black Snail Collagen Eye Cream", capacity: "30ml", retailPriceUsd: 19.5, exwPriceKrw: 8200 },
  { productId: "8809080826201", productName: "Black Snail Collagen Cream", capacity: "50ml", retailPriceUsd: 22.0, exwPriceKrw: 8500 },
  { productId: "8809080824627", productName: "TXA Niacinamide Toning Ampoule", capacity: "50ml", retailPriceUsd: 21.0, exwPriceKrw: 6805 },
  { productId: "8809080826218", productName: "Ultra Hyaluronic Toner", capacity: "150ml", retailPriceUsd: 19.0, exwPriceKrw: 7500 },
  { productId: "8809080826225", productName: "Ultra Hyaluronic Emulsion", capacity: "100ml", retailPriceUsd: 19.5, exwPriceKrw: 8000 },
  { productId: "8809080826249", productName: "Ultra Hyaluronic Cream", capacity: "50ml", retailPriceUsd: 22.0, exwPriceKrw: 8500 },
  { productId: "8809080826232", productName: "Ultra Hyaluronic Ampoule", capacity: "50ml", retailPriceUsd: 21.0, exwPriceKrw: 8200 },
  { productId: "8809080826263", productName: "Vita C Toning Toner", capacity: "150ml", retailPriceUsd: 19.0, exwPriceKrw: 7500 },
  { productId: "8809080826287", productName: "Vita C Toning Cream", capacity: "50ml", retailPriceUsd: 22.0, exwPriceKrw: 8500 },
  { productId: "8809080826461", productName: "Brown Rice Ceramide Sun Screen", capacity: "50ml", retailPriceUsd: 21.0, exwPriceKrw: 8000 },
];

/** 상품명으로 Barcode(EAN) productId 조회 — Product Line 미사용 */
export function resolveTradeProductId(
  productName: string,
  barcodeFromDb?: string | null
): { productId: string; capacity: string; exwPriceKrw: number } | null {
  if (barcodeFromDb) {
    const byBarcode = COXIR_TRADE_CATALOG.find((p) => p.productId === barcodeFromDb);
    if (byBarcode) {
      return {
        productId: byBarcode.productId,
        capacity: byBarcode.capacity,
        exwPriceKrw: byBarcode.exwPriceKrw,
      };
    }
    return { productId: barcodeFromDb, capacity: "—", exwPriceKrw: 0 };
  }

  const normalized = productName.toLowerCase().trim();
  const match = COXIR_TRADE_CATALOG.find(
    (p) =>
      normalized.includes(p.productName.toLowerCase()) ||
      p.productName.toLowerCase().includes(normalized)
  );
  if (match) {
    return {
      productId: match.productId,
      capacity: match.capacity,
      exwPriceKrw: match.exwPriceKrw,
    };
  }
  return null;
}
