"use client";

import { useMemo } from "react";
import type { CatalogProductDetail } from "@/lib/catalog-product-types";
import {
  buildProductPricingDisplay,
  formatKrw,
  formatTaka,
} from "@/lib/product-pricing";

type ProductDetailPurchasePanelProps = {
  product: CatalogProductDetail;
  quantity: number;
  onQuantityChange: (qty: number) => void;
  onRequestQuote: () => void;
  onAddToInquiryCart: () => void;
  compact?: boolean;
};

function B2BIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path d="M16 16v-2a4 4 0 0 0-8 0v2" />
      <rect x="3" y="8" width="18" height="12" rx="1" />
      <path d="M8 8V6a4 4 0 0 1 8 0v2" />
    </svg>
  );
}

export function ProductDetailPurchasePanel({
  product,
  quantity,
  onQuantityChange,
  onRequestQuote,
  onAddToInquiryCart,
  compact = false,
}: ProductDetailPurchasePanelProps) {
  const pricing = useMemo(() => buildProductPricingDisplay(product), [product]);

  const unitLanded = pricing?.totalLandedPrice ?? 0;
  const lineTotal = unitLanded * quantity;

  const logisticsRows = pricing
    ? [
        { ko: "물품가격", en: "Product price", value: formatTaka(pricing.currentPriceTaka) },
        { ko: "국제 배송비", en: "International shipping", value: formatTaka(pricing.intlShipping) },
        { ko: "통관·관세", en: "Customs & duties", value: formatTaka(pricing.customsDuty) },
        { ko: "현지 배송", en: "Local delivery (BD)", value: formatTaka(pricing.localDelivery) },
      ]
    : [];

  return (
    <div className={`product-purchase${compact ? " product-purchase--compact" : ""}`}>
      {!compact ? (
        <>
          <p className="product-purchase__category">{product.Category?.name}</p>
          <p className="product-purchase__brand">{product.Brand?.name}</p>
          <h1 className="product-purchase__title">{product.productName}</h1>
          <p className="product-purchase__rating">★ 4.8 · Authentic K-Beauty · Seoul sourcing</p>
        </>
      ) : null}

      {pricing ? (
        <>
          <div className="product-purchase__msrp-block">
            <span className="product-purchase__label">Korea MSRP · 한국 권장소비자가</span>
            <div className="product-purchase__msrp-dual">
              {pricing.discountPercent > 0 ? (
                <span className="product-purchase__discount-pct">
                  {Math.round(pricing.discountPercent)}%
                </span>
              ) : null}
              {pricing.msrpKrw > 0 ? (
                <span className="product-purchase__strike">{formatKrw(pricing.msrpKrw)}</span>
              ) : null}
              <span className="product-purchase__strike">
                {formatTaka(pricing.msrpTaka)} TK
              </span>
            </div>
          </div>

          <div className="product-purchase__sale-block">
            <span className="product-purchase__label">Product price · 물품가격 (TK)</span>
            <p className="product-purchase__sale-price">
              {formatTaka(pricing.currentPriceTaka)} <span>TK</span>
            </p>
          </div>

          <div className="product-purchase__logistics">
            {logisticsRows.map((row) => (
              <div key={row.en} className="product-purchase__logistics-row">
                <span>
                  {row.ko}
                  <em>{row.en}</em>
                </span>
                <strong>{row.value}</strong>
              </div>
            ))}
            <div className="product-purchase__logistics-row product-purchase__logistics-row--unit">
              <span>
                Unit landed · 1개당 도착가
                <em>Per unit (TK)</em>
              </span>
              <strong>{formatTaka(unitLanded)}</strong>
            </div>
          </div>
        </>
      ) : (
        <p className="product-purchase__pending">
          물품가격(타카) 미등록 — 관리자에서 BDT 필드를 입력해 주세요.
        </p>
      )}

      <div className="product-purchase__qty">
        <span className="product-purchase__label">수량 선택</span>
        <div className="product-purchase__qty-control">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
          >
            −
          </button>
          <input
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => {
              const n = Number(e.target.value);
              onQuantityChange(Number.isNaN(n) || n < 1 ? 1 : Math.floor(n));
            }}
          />
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => onQuantityChange(quantity + 1)}
          >
            +
          </button>
        </div>
      </div>

      <div className="product-purchase__total">
        <span>
          총 {quantity}개 · Total ({quantity} units)
        </span>
        <strong className="product-purchase__total-price">
          {pricing ? formatTaka(lineTotal) : "—"} TK
        </strong>
      </div>

      <p className="product-purchase__note">
        한국에서 포워더 인계 후, 방글라데시 현지 계좌로 타카(TK) 결제. USD 소매 결제 없음.
      </p>

      <button type="button" className="product-purchase__rfq-btn" onClick={onRequestQuote}>
        <B2BIcon />
        최종 결재가 · Final payment price
      </button>

      <button type="button" className="product-purchase__cart-btn" onClick={onAddToInquiryCart}>
        장바구니 (cart)
      </button>
    </div>
  );
}
