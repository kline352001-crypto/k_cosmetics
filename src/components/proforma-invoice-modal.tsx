"use client";

import React from "react";
import type { B2BQuoteRecord } from "@/lib/b2b-types";
import {
  DEFAULT_FEE_TERMS,
  DEFAULT_TRADE_TERMS,
  EXPORT_COMPANY,
  K_BEAUTY_PREMIUM,
} from "@/lib/trade-constants";

const GOLD = "#D4AF37";
const INK = "#1A1A1A";
const MUTED = "#666";
const BORDER = "#ccc";

function fmtDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}

function fmtKrw(n: number | null): string {
  if (n == null) return "—";
  return `₩${n.toLocaleString()}`;
}

function handlePrint() {
  window.print();
}

export function ProformaInvoiceModal({
  quote,
  onClose,
}: {
  quote: B2BQuoteRecord;
  onClose: () => void;
}) {
  const qty = quote.requestedQuantity ?? 0;
  const unit = quote.approvedPrice ?? 0;
  const lineTotal = qty * unit;
  const tradeTerms = quote.tradeTerms ?? DEFAULT_TRADE_TERMS;
  const feeTerms = quote.feeTerms ?? DEFAULT_FEE_TERMS;

  return (
    <div
      className="proforma-print-overlay proforma-no-print-parent"
      role="presentation"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 300,
        background: "rgba(26,26,26,0.55)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        overflowY: "auto",
      }}
    >
      <div
        id="proforma-print-root"
        role="dialog"
        aria-modal="true"
        aria-labelledby="proforma-title"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "920px",
          background: "#fff",
          border: `2px solid ${GOLD}`,
          boxShadow: "0 40px 100px rgba(0,0,0,0.2)",
          fontFamily: "'DM Sans', Arial, sans-serif",
          color: INK,
          margin: "auto",
        }}
      >
        <div
          style={{
            background: `linear-gradient(135deg, ${GOLD} 0%, #b8941f 100%)`,
            padding: "20px 32px",
            textAlign: "center",
          }}
        >
          <p
            style={{
              fontSize: "10px",
              letterSpacing: "0.35em",
              color: "rgba(255,255,255,0.85)",
              marginBottom: "6px",
            }}
          >
            K-BEAUTY PREMIUM
          </p>
          <h2
            id="proforma-title"
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: "22px",
              fontWeight: 700,
              color: "#fff",
              letterSpacing: "0.08em",
              margin: 0,
            }}
          >
            OFFICIAL PROFORMA INVOICE
          </h2>
          <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.9)", marginTop: "8px" }}>
            2026 QUOTATION · Brand: {K_BEAUTY_PREMIUM.brandDisplay.toUpperCase()}
          </p>
        </div>

        <div style={{ padding: "28px 32px 32px" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "16px",
              marginBottom: "24px",
              fontSize: "12px",
            }}
          >
            <div>
              <p style={{ color: MUTED, marginBottom: "4px" }}>Receiver</p>
              <p style={{ fontWeight: 700 }}>{K_BEAUTY_PREMIUM.receiver}</p>
              <p style={{ color: MUTED, marginTop: "12px", marginBottom: "4px" }}>
                Buyer Contact
              </p>
              <p>{quote.buyerWhatsApp ?? "—"}</p>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ color: MUTED, marginBottom: "4px" }}>Quote No.</p>
              <p style={{ fontWeight: 700, color: GOLD, fontSize: "16px" }}>
                {quote.invoiceNumber ?? "—"}
              </p>
              <p style={{ color: MUTED, marginTop: "12px", marginBottom: "4px" }}>
                Valid until
              </p>
              <p>{fmtDate(quote.validUntil)}</p>
              <p style={{ fontSize: "10px", color: MUTED, marginTop: "8px" }}>
                {K_BEAUTY_PREMIUM.fxRateNote} · {K_BEAUTY_PREMIUM.vatNote}
              </p>
            </div>
          </div>

          <div
            style={{
              border: `1px solid ${BORDER}`,
              padding: "12px 16px",
              marginBottom: "20px",
              fontSize: "11px",
              background: "#fafafa",
            }}
          >
            <strong>Export Company:</strong> {EXPORT_COMPANY.name} · Person in Charge: (
            {EXPORT_COMPANY.contact}) · Tel: {EXPORT_COMPANY.tel} · Fax: {EXPORT_COMPANY.fax} ·{" "}
            E-mail: {EXPORT_COMPANY.email}
            <br />
            {EXPORT_COMPANY.address}
          </div>

          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "12px",
              marginBottom: "20px",
            }}
          >
            <thead>
              <tr style={{ background: "#f5f5f5", borderBottom: `2px solid ${GOLD}` }}>
                {["Product ID", "Product Name", "Capacity", "Qty", "Unit Price (EXW ₩)", "Line Total"].map(
                  (h) => (
                    <th
                      key={h}
                      style={{
                        padding: "10px 8px",
                        textAlign: h.includes("Qty") || h.includes("Price") || h.includes("Total") ? "right" : "left",
                        fontWeight: 700,
                        letterSpacing: "0.04em",
                        fontSize: "10px",
                      }}
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                <td style={{ padding: "12px 8px", fontFamily: "monospace", fontSize: "11px" }}>
                  {quote.tradeProductId ?? "—"}
                </td>
                <td style={{ padding: "12px 8px", fontWeight: 500 }}>
                  {quote.productName ?? quote.title}
                </td>
                <td style={{ padding: "12px 8px" }}>{quote.capacity ?? "—"}</td>
                <td style={{ padding: "12px 8px", textAlign: "right" }}>{qty.toLocaleString()}</td>
                <td style={{ padding: "12px 8px", textAlign: "right" }}>{fmtKrw(unit)}</td>
                <td style={{ padding: "12px 8px", textAlign: "right", fontWeight: 700 }}>
                  {fmtKrw(lineTotal)}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={5} style={{ padding: "14px 8px", textAlign: "right", fontWeight: 700 }}>
                  GRAND TOTAL (EXW)
                </td>
                <td
                  style={{
                    padding: "14px 8px",
                    textAlign: "right",
                    fontWeight: 700,
                    fontSize: "15px",
                    color: GOLD,
                    borderTop: `2px solid ${GOLD}`,
                  }}
                >
                  {fmtKrw(lineTotal)}
                </td>
              </tr>
            </tfoot>
          </table>

          {quote.requirements && (
            <div style={{ marginBottom: "16px", fontSize: "11px" }}>
              <strong>Buyer Requirements:</strong> {quote.requirements}
            </div>
          )}

          {quote.adminMemo && (
            <div
              style={{
                marginBottom: "20px",
                padding: "12px",
                background: "#fffbf0",
                borderLeft: `3px solid ${GOLD}`,
                fontSize: "11px",
              }}
            >
              <strong>Trade Desk Memo:</strong> {quote.adminMemo}
            </div>
          )}

          <div
            style={{
              borderTop: `1px solid ${BORDER}`,
              paddingTop: "20px",
              fontSize: "11px",
              lineHeight: 1.7,
            }}
          >
            <p style={{ fontWeight: 700, marginBottom: "10px", letterSpacing: "0.05em" }}>
              TRADE &amp; PAYMENT CONDITIONS
            </p>
            <ul style={{ margin: 0, paddingLeft: "18px", color: INK }}>
              <li>{tradeTerms}</li>
              <li style={{ marginTop: "8px", fontWeight: 600 }}>{feeTerms}</li>
              <li style={{ marginTop: "8px", color: MUTED }}>
                * This quotation is only valid for minimum order of inbox qty/SKU
              </li>
              <li style={{ color: MUTED }}>
                * The business partnership will be immediately terminated if distribution occurs
                through any channels that were not pre-approved.
              </li>
            </ul>
            <p style={{ marginTop: "16px", fontSize: "10px", color: MUTED }}>
              {K_BEAUTY_PREMIUM.version} · Issued {fmtDate(quote.approvedAt)}
            </p>
          </div>

          <div
            className="proforma-no-print"
            style={{ marginTop: "24px", display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}
          >
            <button
              type="button"
              onClick={handlePrint}
              style={{
                padding: "12px 28px",
                background: GOLD,
                color: "#fff",
                border: "none",
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.15em",
                cursor: "pointer",
              }}
            >
              PRINT / SAVE AS PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: "12px 28px",
                background: INK,
                color: "#fff",
                border: "none",
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.15em",
                cursor: "pointer",
              }}
            >
              CLOSE DOCUMENT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
