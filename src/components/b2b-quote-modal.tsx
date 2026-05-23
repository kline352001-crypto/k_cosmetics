"use client";

import { useEffect, useState } from "react";
import { submitB2BQuoteRequest } from "@/app/actions";

const GOLD = "#D4AF37";
const ROSE = "#FDF2F2";
const INK = "#1A1A1A";
const MUTED = "#888";

const B2B_SUCCESS_MESSAGE =
  "문의가 성공적으로 접수되었습니다. K-Beauty Premium 무역 담당자가 수량에 맞는 최적의 맞춤형 공급 단가 안내서를 신속하게 발송해 드리겠습니다.";

export type B2BModalProduct = {
  id: string;
  productName: string;
  brandName?: string;
};

type B2BQuoteModalProps = {
  product: B2BModalProduct;
  initialQuantity?: number;
  onClose: () => void;
};

export function B2BQuoteModal({
  product,
  initialQuantity = 1,
  onClose,
}: B2BQuoteModalProps) {
  const [quantity, setQuantity] = useState(String(initialQuantity));
  const [contact, setContact] = useState("");
  const [requirements, setRequirements] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    setQuantity(String(initialQuantity));
  }, [initialQuantity, product.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, submitting]);

  useEffect(() => {
    if (!success) return;
    const t = setTimeout(() => onClose(), 2800);
    return () => clearTimeout(t);
  }, [success, onClose]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    const qty = Number(String(quantity).replace(/,/g, "").trim());
    if (!String(quantity).trim() || Number.isNaN(qty) || qty <= 0) {
      setFormError("희망 구매 수량을 숫자로 입력해 주세요.");
      return;
    }
    if (!contact.trim()) {
      setFormError("바이어 연락처를 입력해 주세요.");
      return;
    }

    setSubmitting(true);
    const result = await submitB2BQuoteRequest({
      productId: product.id,
      productName: product.productName,
      brandName: product.brandName,
      quantity: qty,
      contact: contact.trim(),
      requirements: requirements.trim(),
    });
    setSubmitting(false);

    if (result.success) {
      setSuccess(true);
    } else {
      setFormError(result.error);
    }
  }

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: "11px",
    letterSpacing: "0.15em",
    color: MUTED,
    marginBottom: "8px",
    fontWeight: 700,
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "12px 14px",
    border: `1px solid rgba(212,175,55,0.35)`,
    background: ROSE,
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "'DM Sans', sans-serif",
  };

  return (
    <div
      role="presentation"
      onClick={() => !submitting && !success && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 300,
        background: "rgba(26,26,26,0.45)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="b2b-modal-title"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "520px",
          background: "linear-gradient(180deg, #fff 0%, #fffdfb 100%)",
          border: `1px solid rgba(212,175,55,0.45)`,
          boxShadow:
            "0 40px 100px rgba(26,26,26,0.1), 0 0 0 1px rgba(255,255,255,0.8) inset",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            background: `linear-gradient(135deg, rgba(212,175,55,0.14) 0%, rgba(253,242,242,0.6) 100%)`,
            borderBottom: `1px solid rgba(212,175,55,0.25)`,
            padding: "28px 32px 24px",
            textAlign: "center",
          }}
        >
          <p
            style={{
              fontFamily: "Georgia, serif",
              fontSize: "22px",
              fontWeight: 700,
              color: GOLD,
              marginBottom: "12px",
            }}
          >
            Request for Quote
          </p>
          <p style={{ fontSize: "13px", lineHeight: 1.75, color: INK, fontFamily: "Georgia, serif" }}>
            Bangladesh buyers settle in Taka (TK) via our local office. No USD retail checkout.
          </p>
        </div>

        <div style={{ padding: "28px 32px 36px", position: "relative" }}>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
            style={{
              position: "absolute",
              top: "16px",
              right: "16px",
              background: "none",
              border: "none",
              fontSize: "22px",
              color: MUTED,
              cursor: submitting ? "not-allowed" : "pointer",
            }}
          >
            ×
          </button>

          {success ? (
            <p
              style={{
                textAlign: "center",
                fontFamily: "'Playfair Display', serif",
                fontSize: "18px",
                lineHeight: 1.6,
                padding: "24px 8px",
              }}
            >
              {B2B_SUCCESS_MESSAGE}
            </p>
          ) : (
            <>
              <h3
                id="b2b-modal-title"
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: "22px",
                  marginBottom: "6px",
                }}
              >
                {product.productName}
              </h3>
              {product.brandName ? (
                <p style={{ fontSize: "12px", color: MUTED, marginBottom: "24px" }}>
                  {product.brandName}
                </p>
              ) : null}

              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: "18px" }}>
                  <label style={labelStyle}>희망 구매 수량 (개)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    style={inputStyle}
                    disabled={submitting}
                  />
                </div>
                <div style={{ marginBottom: "18px" }}>
                  <label style={labelStyle}>바이어 연락처 (WhatsApp / Phone)</label>
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="+880 1XXX-XXXXXX"
                    style={inputStyle}
                    disabled={submitting}
                  />
                </div>
                <div style={{ marginBottom: "22px" }}>
                  <label style={labelStyle}>추가 요구사항</label>
                  <textarea
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    rows={4}
                    style={{ ...inputStyle, resize: "vertical", minHeight: "96px" }}
                    disabled={submitting}
                  />
                </div>
                {formError ? (
                  <p style={{ color: "#a33", fontSize: "13px", marginBottom: "16px" }}>
                    {formError}
                  </p>
                ) : null}
                <button type="submit" disabled={submitting} className="b2b-submit-btn">
                  {submitting ? "SUBMITTING..." : "최종 결재가 · Final payment price"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
