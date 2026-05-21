"use client";

import React, { useEffect, useState } from "react";
import { getShippableQuotes, updateQuoteShippingStatus } from "@/app/actions";
import type { B2BQuoteRecord, ShippingStatus } from "@/lib/b2b-types";
import { SHIPPING_STATUS_LABEL } from "@/lib/b2b-types";

const GOLD = "#D4AF37";
const ROSE = "#FDF2F2";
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

const SHIPPING_OPTIONS: ShippingStatus[] = [
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
];

export function AdminShippingPanel() {
  const [quotes, setQuotes] = useState<B2BQuoteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [shippingStatus, setShippingStatus] = useState<ShippingStatus>("PROCESSING");
  const [logisticsNote, setLogisticsNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const rows = await getShippableQuotes();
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

  useEffect(() => {
    if (selected) {
      setShippingStatus(selected.shippingStatus);
      setLogisticsNote(selected.logisticsNote ?? "");
    }
  }, [selected?.id, selected?.shippingStatus, selected?.logisticsNote]);

  async function handleSave() {
    if (!selected) return;
    setError("");
    setMessage("");
    setSubmitting(true);
    const result = await updateQuoteShippingStatus({
      quoteId: selected.id,
      shippingStatus,
      logisticsNote,
    });
    setSubmitting(false);
    if (result.success) {
      setMessage("배송 상태가 DB에 저장되었습니다. MY SOVEREIGN 타임라인에 반영됩니다.");
      await load();
    } else {
      setError(result.error);
    }
  }

  return (
    <section>
      <div style={{ marginBottom: "28px" }}>
        <h2
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "28px",
            fontWeight: 400,
          }}
        >
          Manual Shipping Tracker
        </h2>
        <p style={{ color: MUTED, fontSize: "14px", marginTop: "8px" }}>
          승인된 Proforma Invoice 건의 배송 상태를 수동으로 변경·저장합니다.
        </p>
      </div>

      {loading ? (
        <p style={{ color: GOLD }}>Loading shippable orders...</p>
      ) : quotes.length === 0 ? (
        <div
          style={{
            padding: "40px",
            textAlign: "center",
            background: "#fff",
            border: "1px solid rgba(212,175,55,0.25)",
          }}
        >
          <p style={{ color: MUTED }}>배송 추적 가능한 승인 견적이 없습니다.</p>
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
                  {q.invoiceNumber} · {SHIPPING_STATUS_LABEL[q.shippingStatus]}
                </p>
                <p style={{ fontWeight: 600, marginTop: "4px" }}>{q.productName}</p>
                <p style={{ fontSize: "11px", color: MUTED, marginTop: "4px" }}>
                  Qty {q.requestedQuantity?.toLocaleString() ?? "—"}
                </p>
              </button>
            ))}
          </div>

          {selected && (
            <div
              style={{
                background: "#fff",
                border: "1px solid rgba(212,175,55,0.35)",
                padding: "28px",
              }}
            >
              <h3
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: "20px",
                  marginBottom: "8px",
                }}
              >
                {selected.productName}
              </h3>
              <p style={{ fontSize: "12px", color: MUTED, marginBottom: "20px" }}>
                Invoice {selected.invoiceNumber}
              </p>

              <div style={{ marginBottom: "14px" }}>
                <label style={labelStyle}>배송 상태 (shippingStatus)</label>
                <select
                  value={shippingStatus}
                  onChange={(e) => setShippingStatus(e.target.value as ShippingStatus)}
                  style={inputStyle}
                >
                  {SHIPPING_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {SHIPPING_STATUS_LABEL[s]} ({s})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={labelStyle}>물류 메모 (logisticsNote)</label>
                <textarea
                  value={logisticsNote}
                  onChange={(e) => setLogisticsNote(e.target.value)}
                  rows={4}
                  placeholder="e.g. Incheon port departure 2026-05-20 · Tracking ref KC-8842"
                  style={{ ...inputStyle, resize: "vertical" }}
                />
              </div>

              {error && (
                <p style={{ color: "#a33", fontSize: "13px", marginBottom: "12px" }}>{error}</p>
              )}
              {message && (
                <p
                  style={{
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
                onClick={handleSave}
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
                {submitting ? "SAVING..." : "배송 상태 저장"}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
