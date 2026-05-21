"use client";

import React, { useState } from "react";
import { AdminCategoryManager } from "@/components/admin-category-manager";
import { AdminMemberManager } from "@/components/admin-member-manager";
import { AdminProductManager } from "@/components/admin-product-manager";
import { AdminQuoteCockpit } from "@/components/admin-quote-cockpit";
import { AdminShippingPanel } from "@/components/admin-shipping-panel";

const GOLD = "#D4AF37";
const MUTED = "#888";

type AdminTab = "products" | "invoice" | "shipping" | "members";

export function AdminHub() {
  const [tab, setTab] = useState<AdminTab>("products");

  const tabs: { id: AdminTab; label: string }[] = [
    { id: "products", label: "상품 관리" },
    { id: "invoice", label: "인보이스 발행" },
    { id: "shipping", label: "배송 추적" },
    { id: "members", label: "회원 관리" },
  ];

  return (
    <div>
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
          OWNER ONLY · INTERNAL ADMIN
        </p>
        <h2
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "36px",
            fontWeight: 400,
          }}
        >
          Admin Control Center
        </h2>
        <p style={{ color: MUTED, fontSize: "14px", marginTop: "8px" }}>
          외부 연동 없이 플랫폼 내부에서 상품·견적·배송을 관리합니다.
        </p>
      </div>

      <nav
        style={{
          display: "flex",
          gap: "8px",
          marginBottom: "32px",
          flexWrap: "wrap",
        }}
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            style={{
              padding: "10px 20px",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.12em",
              cursor: "pointer",
              border:
                tab === t.id ? `2px solid ${GOLD}` : "1px solid rgba(212,175,55,0.35)",
              background: tab === t.id ? "#fffbf0" : "#fff",
              color: tab === t.id ? "#1A1A1A" : MUTED,
            }}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {tab === "products" && (
        <>
          <AdminCategoryManager />
          <AdminProductManager />
        </>
      )}
      {tab === "invoice" && <AdminQuoteCockpit />}
      {tab === "shipping" && <AdminShippingPanel />}
      {tab === "members" && <AdminMemberManager />}
    </div>
  );
}
