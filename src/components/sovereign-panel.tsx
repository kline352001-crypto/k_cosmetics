"use client";

import React, { useCallback, useEffect, useState } from "react";
import { getApprovedQuoteRequests } from "@/app/actions";
import type { B2BQuoteRecord } from "@/lib/b2b-types";
import {
  SHIPPING_STATUS_LABEL,
  SHIPPING_STATUS_STEP,
  SHIPPING_STEPS,
} from "@/lib/b2b-types";
import { ProformaInvoiceModal } from "@/components/proforma-invoice-modal";

const GOLD = "#D4AF37";
const INK = "#1A1A1A";
const MUTED = "#888";

function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div style={{ marginBottom: "40px" }}>
      <p
        style={{
          fontSize: "11px",
          letterSpacing: "0.3em",
          color: GOLD,
          fontWeight: 700,
          marginBottom: "12px",
        }}
      >
        {eyebrow}
      </p>
      <h2
        style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: "42px",
          fontWeight: 400,
        }}
      >
        {title}
      </h2>
      <p style={{ color: MUTED, fontSize: "14px", marginTop: "10px" }}>{subtitle}</p>
    </div>
  );
}

function ShippingTimeline({ quote }: { quote: B2BQuoteRecord }) {
  const activeStep = SHIPPING_STATUS_STEP[quote.shippingStatus];
  const isTerminal = activeStep < 0;

  return (
    <div style={{ marginTop: "16px" }}>
      <p
        style={{
          fontSize: "10px",
          letterSpacing: "0.15em",
          color: GOLD,
          fontWeight: 700,
          marginBottom: "12px",
        }}
      >
        LOGISTICS TIMELINE · {SHIPPING_STATUS_LABEL[quote.shippingStatus]}
      </p>
      {isTerminal ? (
        <p style={{ fontSize: "12px", color: MUTED }}>
          Order status: {SHIPPING_STATUS_LABEL[quote.shippingStatus]}
        </p>
      ) : (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0",
            position: "relative",
          }}
        >
          {SHIPPING_STEPS.map((step, idx) => {
            const done = idx <= activeStep;
            const current = idx === activeStep;
            return (
              <React.Fragment key={step}>
                <div style={{ textAlign: "center", flex: "0 0 auto", minWidth: "72px" }}>
                  <div
                    style={{
                      width: "28px",
                      height: "28px",
                      borderRadius: "50%",
                      margin: "0 auto 6px",
                      background: done ? GOLD : "#eee",
                      border: current ? `2px solid ${INK}` : "2px solid transparent",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "11px",
                      fontWeight: 700,
                      color: done ? "#fff" : MUTED,
                    }}
                  >
                    {idx + 1}
                  </div>
                  <p
                    style={{
                      fontSize: "9px",
                      letterSpacing: "0.06em",
                      color: done ? INK : MUTED,
                      fontWeight: current ? 700 : 400,
                    }}
                  >
                    {step}
                  </p>
                </div>
                {idx < SHIPPING_STEPS.length - 1 && (
                  <div
                    style={{
                      flex: 1,
                      height: "2px",
                      background: idx < activeStep ? GOLD : "#e0e0e0",
                      marginBottom: "22px",
                      minWidth: "16px",
                    }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}
      {quote.logisticsNote && (
        <p
          style={{
            fontSize: "11px",
            color: MUTED,
            marginTop: "12px",
            padding: "10px",
            background: "#fafafa",
            borderLeft: `3px solid ${GOLD}`,
          }}
        >
          {quote.logisticsNote}
        </p>
      )}
    </div>
  );
}

export function SovereignPanel() {
  const [approvedQuotes, setApprovedQuotes] = useState<B2BQuoteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewQuote, setViewQuote] = useState<B2BQuoteRecord | null>(null);

  const load = useCallback(async () => {
    const rows = await getApprovedQuoteRequests();
    setApprovedQuotes(rows);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, [load]);

  return (
    <section>
      <SectionHeading
        eyebrow="SOVEREIGN MEMBER PORTAL"
        title="MY SOVEREIGN"
        subtitle="승인된 B2B Proforma Invoice 및 구매·물류 내역"
      />

      <h3
        style={{
          fontSize: "13px",
          letterSpacing: "0.2em",
          color: GOLD,
          fontWeight: 700,
          marginBottom: "16px",
        }}
      >
        APPROVED B2B PROFORMA INVOICES
      </h3>

      {loading ? (
        <p style={{ color: MUTED }}>Loading approved documents...</p>
      ) : approvedQuotes.length === 0 ? (
        <div
          style={{
            padding: "32px",
            background: "#fff",
            border: "1px solid rgba(212,175,55,0.2)",
            marginBottom: "40px",
            textAlign: "center",
          }}
        >
          <p style={{ color: MUTED, fontSize: "14px" }}>
            아직 승인된 Proforma Invoice가 없습니다. 대량구매 문의 후 무역 담당자 승인을
            기다려 주세요.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            marginBottom: "48px",
          }}
        >
          {approvedQuotes.map((q) => (
            <article
              key={q.id}
              style={{
                background: "#fff",
                border: `1px solid rgba(212,175,55,0.35)`,
                padding: "24px 28px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "16px",
                  alignItems: "flex-start",
                }}
              >
                <div>
                  <span
                    style={{
                      fontSize: "10px",
                      letterSpacing: "0.15em",
                      color: GOLD,
                      fontWeight: 700,
                    }}
                  >
                    RESPONDED · {q.invoiceNumber}
                  </span>
                  <h4 style={{ fontSize: "17px", fontWeight: 500, marginTop: "8px" }}>
                    {q.productName}
                  </h4>
                  <p style={{ fontSize: "12px", color: MUTED, marginTop: "6px" }}>
                    Product ID: {q.tradeProductId} · Qty{" "}
                    {q.requestedQuantity?.toLocaleString()} · Unit{" "}
                    {q.approvedPrice != null ? `₩${q.approvedPrice.toLocaleString()}` : "—"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setViewQuote(q)}
                  style={{
                    padding: "10px 20px",
                    background: GOLD,
                    color: "#fff",
                    border: "none",
                    fontSize: "11px",
                    fontWeight: 700,
                    letterSpacing: "0.12em",
                    cursor: "pointer",
                  }}
                >
                  VIEW PROFORMA INVOICE
                </button>
              </div>
              <ShippingTimeline quote={q} />
            </article>
          ))}
        </div>
      )}

      {viewQuote && (
        <ProformaInvoiceModal quote={viewQuote} onClose={() => setViewQuote(null)} />
      )}
    </section>
  );
}
