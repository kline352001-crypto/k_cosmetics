"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getProductById } from "@/app/actions";
import { B2BQuoteModal } from "@/components/b2b-quote-modal";
import { ProductDetailLongContent } from "@/components/product-detail-long-content";
import { ProductDetailPurchasePanel } from "@/components/product-detail-purchase-panel";
import type { CatalogProductDetail } from "@/lib/catalog-product-types";
import { addToInquiryCart } from "@/lib/inquiry-cart";
import {
  buildProductPricingDisplay,
  computeTotalLandedPrice,
} from "@/lib/product-pricing";

const ROSE = "#FDF2F2";
const GOLD = "#D4AF37";

type TabId = "detail" | "reviews" | "qa";

type ProductDetailViewProps = {
  productId: string;
  initialProduct?: CatalogProductDetail | null;
};

export function ProductDetailView({
  productId,
  initialProduct = null,
}: ProductDetailViewProps) {
  const [product, setProduct] = useState<CatalogProductDetail | null>(
    initialProduct
  );
  const [loading, setLoading] = useState(!initialProduct);
  const [activeTab, setActiveTab] = useState<TabId>("detail");
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [showRfq, setShowRfq] = useState(false);
  const [cartMessage, setCartMessage] = useState("");

  useEffect(() => {
    if (initialProduct) return;
    let cancelled = false;
    setLoading(true);
    getProductById(productId).then((row) => {
      if (cancelled) return;
      setProduct(row as CatalogProductDetail | null);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [productId, initialProduct]);

  const images = useMemo(() => {
    const list = product?.images?.filter((u) => u?.trim()) ?? [];
    return list.length > 0 ? list : [];
  }, [product]);

  const pricing = useMemo(
    () => (product ? buildProductPricingDisplay(product) : null),
    [product]
  );

  function handleAddToInquiryCart() {
    if (!product) return;
    const unit =
      pricing?.totalLandedPrice ??
      computeTotalLandedPrice({
        currentPriceBdt: product.currentPriceBdt ?? 0,
        intlShippingFee: product.intlShippingFee,
        customsDuty: product.customsDuty,
        localDeliveryFee: product.localDeliveryFee,
      });
    addToInquiryCart({
      productId: product.id,
      productName: product.productName,
      brandName: product.Brand?.name,
      quantity,
      unitLandedTaka: unit,
    });
    setCartMessage(`장바구니(cart)에 ${quantity}개 담았습니다.`);
    window.setTimeout(() => setCartMessage(""), 3000);
  }

  if (loading) {
    return (
      <div className="product-page product-page--loading">
        <p>Loading product...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="product-page product-page--loading">
        <p>상품을 찾을 수 없습니다.</p>
        <Link href="/" className="product-page__back-link">
          ← 카탈로그로 돌아가기
        </Link>
      </div>
    );
  }

  const panelProps = {
    product,
    quantity,
    onQuantityChange: setQuantity,
    onRequestQuote: () => setShowRfq(true),
    onAddToInquiryCart: handleAddToInquiryCart,
  };

  return (
    <div className="product-page" style={{ background: ROSE }}>
      <header className="product-page__topbar">
        <Link href="/" className="product-page__back-link">
          ← 카탈로그
        </Link>
        <span className="product-page__topbar-logo">
          K-BD-NEXUS <em>COSMETICS</em>
        </span>
      </header>

      <div className="product-page__hero">
        <div className="product-page__gallery">
          <div className="product-page__main-image">
            {images.length > 0 ? (
              <Image
                src={images[activeImage]}
                alt={product.productName}
                fill
                className="product-page__img"
                sizes="(max-width: 900px) 100vw, 560px"
                unoptimized={images[activeImage].startsWith("http")}
                priority
              />
            ) : (
              <div className="product-page__placeholder">
                <span>{product.Brand?.name}</span>
                <strong>{product.productName}</strong>
              </div>
            )}
          </div>
          {images.length > 1 ? (
            <div className="product-page__thumbs">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  className={`product-page__thumb${i === activeImage ? " product-page__thumb--active" : ""}`}
                  onClick={() => setActiveImage(i)}
                >
                  <Image src={src} alt="" fill unoptimized={src.startsWith("http")} />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <aside className="product-page__purchase-aside">
          <ProductDetailPurchasePanel {...panelProps} />
        </aside>
      </div>

      <nav className="product-page__tabs" aria-label="Product sections">
        {(
          [
            { id: "detail" as const, label: "상세정보", count: null },
            { id: "reviews" as const, label: "리뷰", count: 0 },
            { id: "qa" as const, label: "Q&A", count: 0 },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`product-page__tab${activeTab === tab.id ? " product-page__tab--active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
            {tab.count != null ? ` ${tab.count}` : ""}
          </button>
        ))}
      </nav>

      <div className="product-page__body">
        <div className="product-page__detail-scroll">
          {activeTab === "detail" && (
            <>
              <section className="product-page__section">
                <h2>상품정보</h2>
                <dl className="product-page__spec-table">
                  <div>
                    <dt>브랜드</dt>
                    <dd>{product.Brand?.name ?? "—"}</dd>
                  </div>
                  <div>
                    <dt>카테고리</dt>
                    <dd>{product.Category?.name ?? "—"}</dd>
                  </div>
                  {product.capacity ? (
                    <div>
                      <dt>용량</dt>
                      <dd>{product.capacity}</dd>
                    </div>
                  ) : null}
                  {product.weightGrams ? (
                    <div>
                      <dt>무게</dt>
                      <dd>{product.weightGrams} g</dd>
                    </div>
                  ) : null}
                  {product.barcode ? (
                    <div>
                      <dt>Barcode (EAN)</dt>
                      <dd>{product.barcode}</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt>재고</dt>
                    <dd>{product.stock ?? 0}</dd>
                  </div>
                  <div>
                    <dt>결제 통화</dt>
                    <dd>방글라데시 타카 (TK) · 한국 원화(₩) 참고가 병행</dd>
                  </div>
                </dl>
              </section>

              <section className="product-page__section product-page__section--flush">
                <h2>상품 상세 설명</h2>
                {product.description?.trim() ||
                (product.images?.filter((u) => u?.trim()).length ?? 0) > 0 ? (
                  <ProductDetailLongContent
                    description={product.description}
                    images={images}
                  />
                ) : (
                  <div className="product-page__description">
                    <p>
                      Premium Korean cosmetics sourced in Seoul for Bangladesh wholesale
                      partners. Request a quote for MOQ, certificates, and landed pricing in
                      Taka.
                    </p>
                  </div>
                )}
              </section>

              <section className="product-page__section product-page__detail-visual">
                <div className="product-page__marketing-block">
                  <h3>Best for</h3>
                  <ul>
                    <li>Bangladesh retailers seeking authentic K-Beauty</li>
                    <li>B2B buyers who pay in Taka through our local office</li>
                    <li>Transparent landed cost: product + shipping + customs + local delivery</li>
                  </ul>
                </div>
              </section>
            </>
          )}

          {activeTab === "reviews" && (
            <section className="product-page__section">
              <p className="product-page__empty-tab">리뷰가 곧 제공됩니다.</p>
            </section>
          )}

          {activeTab === "qa" && (
            <section className="product-page__section">
              <p className="product-page__empty-tab">
                제품 문의는 <strong>견적 요청</strong> 또는 WhatsApp으로 접수해 주세요.
              </p>
            </section>
          )}
        </div>

        <aside className="product-page__sticky-rail">
          <ProductDetailPurchasePanel {...panelProps} compact />
          {cartMessage ? (
            <p className="product-page__cart-toast" style={{ borderColor: GOLD }}>
              {cartMessage}
            </p>
          ) : null}
        </aside>
      </div>

      {showRfq ? (
        <B2BQuoteModal
          product={{
            id: product.id,
            productName: product.productName,
            brandName: product.Brand?.name,
          }}
          initialQuantity={quantity}
          onClose={() => setShowRfq(false)}
        />
      ) : null}
    </div>
  );
}
