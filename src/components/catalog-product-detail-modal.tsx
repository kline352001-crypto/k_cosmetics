"use client";

import Image from "next/image";
import { useEffect } from "react";
import type { CatalogProductDetail } from "@/lib/catalog-product-types";

const GOLD = "#D4AF37";

type CatalogProductDetailModalProps = {
  product: CatalogProductDetail | null;
  onClose: () => void;
  onB2bInquiry: (product: {
    id: string;
    productName: string;
    brandName?: string;
  }) => void;
};

function B2BInquiryIcon({ size = 14 }: { size?: number }) {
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
  const displayPrice = hasDiscount ? product.discountPrice! : product.price;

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

            <div className="catalog-product-detail__price-row">
              <span className="catalog-product-detail__price">
                ₩{displayPrice.toLocaleString()}
              </span>
              {hasDiscount ? (
                <span className="catalog-product-detail__price-was">
                  ₩{product.price.toLocaleString()}
                </span>
              ) : null}
            </div>

            {product.rating != null && product.rating > 0 ? (
              <p className="catalog-product-detail__rating">
                Rating {Number(product.rating).toFixed(1)} / 5
              </p>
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
              {product.wholesalePrice != null && product.wholesalePrice > 0 ? (
                <>
                  <dt>Wholesale reference</dt>
                  <dd>₩{product.wholesalePrice.toLocaleString()}</dd>
                </>
              ) : null}
            </dl>

            <div className="catalog-product-detail__description">
              <h3 className="catalog-product-detail__description-title">Product description</h3>
              <p>
                {product.description?.trim() ||
                  "Detailed description will be available soon. Contact us for ingredients, MOQ, and wholesale terms."}
              </p>
            </div>

            <div className="catalog-product-detail__actions">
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
                대량구매 문의 (B2B)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
