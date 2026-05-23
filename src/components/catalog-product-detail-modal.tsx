"use client";

import Image from "next/image";
import { useEffect, useMemo } from "react";
import type { CatalogProductDetail } from "@/lib/catalog-product-types";
import {
  buildProductPricingDisplay,
  formatKrw,
  formatTaka,
} from "@/lib/product-pricing";

type CatalogProductDetailModalProps = {
  product: CatalogProductDetail | null;
  onClose: () => void;
  onB2bInquiry: (product: {
    id: string;
    productName: string;
    brandName?: string;
  }) => void;
};

function B2BInquiryIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M16 16v-2a4 4 0 0 0-8 0v2" />
      <rect x="3" y="8" width="18" height="12" rx="1" />
      <path d="M8 8V6a4 4 0 0 1 8 0v2" />
    </svg>
  );
}

function ProductVisual({ product }: { product: CatalogProductDetail }) {
  const src = product.images?.[0]?.trim();

  if (src) {
    const external = src.startsWith("http");
    return (
      <div className="catalog-product-detail__visual">
        <Image
          src={src}
          alt={product.productName}
          fill
          className="catalog-product-detail__img"
          sizes="(max-width: 900px) 100vw, 480px"
          unoptimized={external}
        />
      </div>
    );
  }

  return (
    <div className="catalog-product-detail__visual catalog-product-detail__visual--placeholder">
      <span className="catalog-product-detail__visual-brand">{product.Brand?.name}</span>
      <span className="catalog-product-detail__visual-name">{product.productName}</span>
    </div>
  );
}

export function CatalogProductDetailModal({
  product,
  onClose,
  onB2bInquiry,
}: CatalogProductDetailModalProps) {
  const pricing = useMemo(
    () => (product ? buildProductPricingDisplay(product) : null),
    [product]
  );

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [product, onClose]);

  useEffect(() => {
    if (!product) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [product]);

  if (!product) return null;

  const hasDiscount =
    product.discountPrice != null &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;
  const legacyKrwPrice = hasDiscount ? product.discountPrice! : product.price;

  const logisticsRows = pricing
    ? [
        {
          label: "Product price",
          labelKo: "물품가격",
          value: formatTaka(pricing.currentPriceTaka),
        },
        {
          label: "International Shipping",
          labelKo: "국제 배송비",
          value: formatTaka(pricing.intlShipping),
        },
        {
          label: "Customs & Duties",
          labelKo: "통관 및 관세",
          value: formatTaka(pricing.customsDuty),
        },
        {
          label: "Local Delivery (Bangladesh)",
          labelKo: "방글라데시 현지 배송",
          value: formatTaka(pricing.localDelivery),
        },
        {
          label: "Total Landed Price",
          labelKo: "최종 합계 (타카)",
          value: formatTaka(pricing.totalLandedPrice),
          highlight: true,
        },
      ]
    : [];

  return (
    <div
      className="catalog-product-detail-overlay"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="catalog-product-detail-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="catalog-product-detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="catalog-product-detail__close"
          onClick={onClose}
          aria-label="Close product detail"
        >
          ×
        </button>

        <div className="catalog-product-detail__layout">
          <ProductVisual product={product} />

          <div className="catalog-product-detail__body">
            <div className="catalog-product-detail__meta">
              {product.isNewProduct ? (
                <span className="catalog-product-detail__badge">NEW</span>
              ) : null}
              {product.Category?.name ? (
                <span className="catalog-product-detail__category">{product.Category.name}</span>
              ) : null}
            </div>

            <p className="catalog-product-detail__brand">{product.Brand?.name ?? "—"}</p>
            <h2 id="catalog-product-detail-title" className="catalog-product-detail__title">
              {product.productName}
            </h2>

            {pricing ? (
              <>
                <p className="catalog-product-detail__price-section-label">
                  Korea reference MSRP · 한국 권장소비자가 (KRW + Taka)
                </p>
                <div className="catalog-product-detail__price-naver">
                  {pricing.discountPercent > 0 ? (
                    <span className="catalog-product-detail__discount-rate">
                      {Math.round(pricing.discountPercent)}%
                    </span>
                  ) : null}
                  <div className="catalog-product-detail__msrp-dual catalog-product-detail__msrp-strike">
                    {pricing.msrpKrw > 0 ? (
                      <span className="catalog-product-detail__msrp-krw">
                        {formatKrw(pricing.msrpKrw)}
                      </span>
                    ) : null}
                    <span className="catalog-product-detail__msrp-taka">
                      {formatTaka(pricing.msrpTaka)} <span className="catalog-product-detail__tk">TK</span>
                    </span>
                  </div>
                </div>

                <p className="catalog-product-detail__price-section-label catalog-product-detail__price-section-label--bd">
                  Bangladesh pricing · 방글라데시 (Taka only)
                </p>
                <div className="catalog-product-detail__current-row">
                  <span className="catalog-product-detail__current-price">
                    {formatTaka(pricing.currentPriceTaka)}
                  </span>
                  <span className="catalog-product-detail__tk catalog-product-detail__tk--large">
                    TK
                  </span>
                </div>
                <p className="catalog-product-detail__bd-note">
                  Export terms are handed to the forwarder in Korea. All amounts below are in
                  Bangladesh Taka (TK) for local buyers — no USD retail checkout.
                </p>
              </>
            ) : (
              <>
                <div className="catalog-product-detail__price-row">
                  <span className="catalog-product-detail__price">
                    {formatKrw(legacyKrwPrice)}
                  </span>
                  {hasDiscount ? (
                    <span className="catalog-product-detail__price-was">
                      {formatKrw(product.price)}
                    </span>
                  ) : null}
                </div>
                <p className="catalog-product-detail__pricing-pending">
                  방글라데시 타카(TK) 가격·물류가 아직 없습니다. 관리자 → 상품 관리에서{" "}
                  <strong>한국 소비자가(₩)</strong>, <strong>병행 MSRP(৳)</strong>,{" "}
                  <strong>물품가격·배송·관세(타카)</strong>를 저장해 주세요.
                </p>
              </>
            )}

            {pricing ? (
              <div className="catalog-product-detail__logistics">
                <h3 className="catalog-product-detail__logistics-title">
                  Logistics Breakdown (Taka)
                </h3>
                <dl className="catalog-product-detail__logistics-grid">
                  {logisticsRows.map((row) => (
                    <div
                      key={row.label}
                      className={`catalog-product-detail__logistics-row${
                        row.highlight ? " catalog-product-detail__logistics-row--total" : ""
                      }`}
                    >
                      <dt>
                        <span className="catalog-product-detail__logistics-en">{row.label}</span>
                        <span className="catalog-product-detail__logistics-ko">{row.labelKo}</span>
                      </dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}

            <dl className="catalog-product-detail__specs">
              {product.capacity ? (
                <>
                  <dt>Capacity</dt>
                  <dd>{product.capacity}</dd>
                </>
              ) : null}
              {product.weightGrams != null && product.weightGrams > 0 ? (
                <>
                  <dt>Net weight</dt>
                  <dd>{product.weightGrams} g</dd>
                </>
              ) : null}
              {product.barcode ? (
                <>
                  <dt>Barcode (EAN)</dt>
                  <dd>{product.barcode}</dd>
                </>
              ) : null}
              <dt>Stock</dt>
              <dd>{product.stock != null ? product.stock.toLocaleString() : "—"}</dd>
            </dl>

            <div className="catalog-product-detail__description">
              <h3 className="catalog-product-detail__description-title">Product description</h3>
              <p>
                {product.description?.trim() ||
                  "Detailed description will be available soon. Contact us for ingredients, MOQ, and wholesale terms."}
              </p>
            </div>

            <div className="catalog-product-detail__actions">
              <p className="catalog-product-detail__b2b-lead">
                Wholesale &amp; bulk orders — request a custom quote. No retail checkout on this
                portal.
              </p>
              <button
                type="button"
                className="catalog-product-detail__b2b-btn"
                onClick={() =>
                  onB2bInquiry({
                    id: product.id,
                    productName: product.productName,
                    brandName: product.Brand?.name,
                  })
                }
              >
                <B2BInquiryIcon />
                대량구매 문의 (B2B) — Request for Quote
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
