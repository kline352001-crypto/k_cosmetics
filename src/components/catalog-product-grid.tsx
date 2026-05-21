"use client";

const GOLD = "#D4AF37";
const INK = "#1A1A1A";

export type CatalogGridProduct = {
  id: string;
  productName: string;
  price: number | string;
  Brand?: { name: string };
};

function B2BInquiryIcon({ size = 13 }: { size?: number }) {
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

type CatalogProductGridProps = {
  products: CatalogGridProduct[];
  onViewDetail: (productId: string) => void;
  onB2bInquiry: (product: { id: string; productName: string; brandName?: string }) => void;
};

export function CatalogProductGrid({
  products,
  onViewDetail,
  onB2bInquiry,
}: CatalogProductGridProps) {
  if (products.length === 0) {
    return (
      <p className="catalog-category-block__empty">
        No products in this category yet.
      </p>
    );
  }

  return (
    <div className="catalog-category-block__grid">
      {products.map((p) => (
        <article
          key={p.id}
          className="catalog-product-card"
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #EAEAEA",
            padding: "20px",
            transition: "all 0.3s ease",
            cursor: "pointer",
          }}
          onClick={() => onViewDetail(p.id)}
        >
          <div
            style={{
              width: "100%",
              height: "350px",
              backgroundColor: "#f9f9f9",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "20px",
              border: "1px solid #f0f0f0",
            }}
          >
            <span
              style={{
                fontSize: "12px",
                color: GOLD,
                letterSpacing: "0.2em",
                fontFamily: "'Playfair Display', serif",
              }}
            >
              {p.Brand?.name}
            </span>
            <span
              style={{
                fontSize: "20px",
                fontWeight: "bold",
                marginTop: "10px",
                fontFamily: "'Playfair Display', serif",
                textAlign: "center",
                padding: "0 12px",
              }}
            >
              {p.productName}
            </span>
          </div>
          <div>
            <h3 style={{ fontSize: "16px", fontWeight: 500, marginBottom: "10px" }}>
              {p.productName}
            </h3>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              <span style={{ fontSize: "18px", fontWeight: 700, color: INK }}>
                ₩{Number(p.price).toLocaleString()}
              </span>
              <div
                style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => onViewDetail(p.id)}
                  style={{
                    fontSize: "11px",
                    fontWeight: 700,
                    color: GOLD,
                    border: `1px solid ${GOLD}`,
                    padding: "6px 10px",
                    letterSpacing: "0.08em",
                    whiteSpace: "nowrap",
                    background: "#fff",
                    cursor: "pointer",
                  }}
                >
                  VIEW DETAIL
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onB2bInquiry({
                      id: p.id,
                      productName: p.productName,
                      brandName: p.Brand?.name,
                    })
                  }
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "10px",
                    fontWeight: 700,
                    color: "#fff",
                    background: `linear-gradient(135deg, ${GOLD} 0%, #c9a227 100%)`,
                    border: `1px solid ${GOLD}`,
                    padding: "6px 12px",
                    letterSpacing: "0.06em",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    boxShadow: "0 2px 8px rgba(212,175,55,0.25)",
                  }}
                >
                  <B2BInquiryIcon />
                  대량구매 문의 (B2B)
                </button>
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
