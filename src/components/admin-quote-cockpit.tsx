"use client";

import React, { useEffect, useState } from "react";
import {
  approveB2BQuoteRequest,
  getPendingQuoteRequests,
} from "@/app/actions";
import type { B2BQuoteRecord } from "@/lib/b2b-types";
import {
  DEFAULT_FEE_TERMS,
  DEFAULT_TRADE_TERMS,
} from "@/lib/trade-constants";

const GOLD = "#D4AF37";
const ROSE = "#FDF2F2";
const INK = "#1A1A1A";
const MUTED = "#888";

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "10px",
  letterSpacing: "0.15em",
  color: MUTED,
  marginBottom: "6px",
  fontWeight: 700,
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  border: "1px solid rgba(212,175,55,0.35)",
  background: ROSE,
  fontSize: "13px",
  boxSizing: "border-box",
  fontFamily: "'DM Sans', sans-serif",
};

export function AdminQuoteCockpit() {
  const [quotes, setQuotes] = useState<B2BQuoteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [approvedPrice, setApprovedPrice] = useState("");
  const [tradeTerms, setTradeTerms] = useState(DEFAULT_TRADE_TERMS);
  const [feeTerms, setFeeTerms] = useState(DEFAULT_FEE_TERMS);
  const [adminMemo, setAdminMemo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const rows = await getPendingQuoteRequests();
      setQuotes(rows);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const selected = quotes.find((q) => q.id === selectedId) ?? quotes[0] ?? null;

  useEffect(() => {
    if (selected && !selectedId) setSelectedId(selected.id);
  }, [selected, selectedId]);

  async function handleIssue() {
    if (!selected) return;
    setError("");
    setMessage("");
    const price = Number(String(approvedPrice).replace(/,/g, "").trim());
    if (!approvedPrice.trim() || Number.isNaN(price) || price <= 0) {
      setError("확정 공급 단가를 입력해 주세요.");
      return;
    }
    setSubmitting(true);
    const result = await approveB2BQuoteRequest({
      quoteId: selected.id,
      approvedPrice: price,
      tradeTerms,
      feeTerms,
      adminMemo,
    });
    setSubmitting(false);
    if (result.success) {
      setMessage(
        `인보이스 ${result.invoiceNumber} 발행 완료 · MY SOVEREIGN 및 배송 추적 탭에서 확인 가능`
      );
      setApprovedPrice("");
      setAdminMemo("");
      setSelectedId(null);
      await load();
    } else {
      setError(result.error);
    }
  }

  return (
    <section>
      <div style={{ marginBottom: "32px" }}>
        <p
          style={{
            fontSize: "11px",
            letterSpacing: "0.3em",
            color: GOLD,
            fontWeight: 700,
            marginBottom: "12px",
          }}
        >
          OWNER ONLY · B2B TRADE DESK
        </p>
        <h2
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "36px",
            fontWeight: 400,
          }}
        >
          Invoice Issuance Cockpit
        </h2>
        <p style={{ color: MUTED, fontSize: "14px", marginTop: "8px" }}>
          접수된 QuoteRequest 확인 → 확정 단가·무역조건 입력 → Proforma Invoice 발행
        </p>
      </div>

      {loading ? (
        <p style={{ color: GOLD }}>Loading pending inquiries...</p>
      ) : quotes.length === 0 ? (
        <div
          style={{
            padding: "40px",
            textAlign: "center",
            background: "#fff",
            border: "1px solid rgba(212,175,55,0.25)",
          }}
        >
          <p style={{ color: MUTED }}>대기 중인 B2B 문의가 없습니다.</p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(280px, 1fr) minmax(360px, 1.2fr)",
            gap: "24px",
            alignItems: "start",
          }}
        >
          {/* Inbox */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {quotes.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setSelectedId(q.id);
                  setError("");
                  setMessage("");
                }}
                style={{
                  textAlign: "left",
                  padding: "16px",
                  background: selected?.id === q.id ? "#fffbf0" : "#fff",
                  border:
                    selected?.id === q.id
                      ? `2px solid ${GOLD}`
                      : "1px solid rgba(212,175,55,0.25)",
                  cursor: "pointer",
                }}
              >
                <p style={{ fontSize: "10px", color: GOLD, letterSpacing: "0.1em" }}>
                  {q.status} · {new Date(q.createdAt).toLocaleDateString()}
                </p>
                <p style={{ fontWeight: 600, marginTop: "4px" }}>
                  {q.productName ?? q.title}
                </p>
                <p style={{ fontSize: "11px", color: MUTED, marginTop: "4px" }}>
                  Qty {q.requestedQuantity?.toLocaleString() ?? "—"} · ID{" "}
                  {q.tradeProductId ?? "TBD"}
                </p>
                <p style={{ fontSize: "11px", color: MUTED }}>
                  {q.buyerWhatsApp}
                </p>
              </button>
            ))}
          </div>

          {/* Approval form */}
          {selected && (
            <div
              style={{
                background: "#fff",
                border: `1px solid rgba(212,175,55,0.35)`,
                padding: "28px",
                boxShadow: "0 16px 48px rgba(212,175,55,0.08)",
              }}
            >
              <h3
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: "20px",
                  marginBottom: "16px",
                }}
              >
                {selected.productName}
              </h3>
              <div
                style={{
                  fontSize: "12px",
                  color: MUTED,
                  marginBottom: "20px",
                  lineHeight: 1.6,
                  padding: "12px",
                  background: ROSE,
                }}
              >
                <p>
                  <strong>Trade Product ID:</strong>{" "}
                  {selected.tradeProductId ?? "(Barcode 매핑 대기)"}
                </p>
                <p>
                  <strong>요청 수량:</strong> {selected.requestedQuantity?.toLocaleString()} 개
                </p>
                <p>
                  <strong>WhatsApp:</strong> {selected.buyerWhatsApp}
                </p>
                {selected.requirements && (
                  <p>
                    <strong>요구사항:</strong> {selected.requirements}
                  </p>
                )}
              </div>

              <div style={{ marginBottom: "14px" }}>
                <label style={labelStyle}>확정 공급 단가 (EXW ₩ / unit)</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={approvedPrice}
                  onChange={(e) => setApprovedPrice(e.target.value)}
                  placeholder="e.g. 8000"
                  style={inputStyle}
                />
              </div>
              <div style={{ marginBottom: "14px" }}>
                <label style={labelStyle}>무역 조건 (tradeTerms)</label>
                <textarea
                  value={tradeTerms}
                  onChange={(e) => setTradeTerms(e.target.value)}
                  rows={2}
                  style={{ ...inputStyle, resize: "vertical" }}
                />
              </div>
              <div style={{ marginBottom: "14px" }}>
                <label style={labelStyle}>수수료 면책 (feeTerms)</label>
                <textarea
                  value={feeTerms}
                  onChange={(e) => setFeeTerms(e.target.value)}
                  rows={2}
                  style={{ ...inputStyle, resize: "vertical" }}
                />
              </div>
              <div style={{ marginBottom: "20px" }}>
                <label style={labelStyle}>WhatsApp용 관리자 메모 (adminMemo)</label>
                <textarea
                  value={adminMemo}
                  onChange={(e) => setAdminMemo(e.target.value)}
                  rows={3}
                  placeholder="바이어에게 전달할 맞춤 안내..."
                  style={{ ...inputStyle, resize: "vertical" }}
                />
              </div>

              {error && (
                <p style={{ color: "#a33", fontSize: "13px", marginBottom: "12px" }}>{error}</p>
              )}
              {message && (
                <p
                  style={{
                    color: INK,
                    fontSize: "13px",
                    marginBottom: "12px",
                    padding: "10px",
                    background: "rgba(212,175,55,0.12)",
                    borderLeft: `3px solid ${GOLD}`,
                  }}
                >
                  {message}
                </p>
              )}

              <button
                type="button"
                onClick={handleIssue}
                disabled={submitting}
                style={{
                  width: "100%",
                  padding: "14px",
                  background: submitting ? MUTED : GOLD,
                  color: "#fff",
                  border: "none",
                  fontSize: "12px",
                  fontWeight: 700,
                  letterSpacing: "0.18em",
                  cursor: submitting ? "wait" : "pointer",
                }}
              >
                {submitting ? "ISSUING..." : "PROFORMA INVOICE 발행"}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
