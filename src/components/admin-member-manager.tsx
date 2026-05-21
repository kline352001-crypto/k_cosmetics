"use client";

import React, { useEffect, useState } from "react";
import { getAdminMemberDetail, getAdminMembers } from "@/app/actions";
import type { AdminMemberDetail, AdminMemberRecord } from "@/lib/member-types";

const GOLD = "#D4AF37";
const ROSE = "#FDF2F2";
const MUTED = "#888";
const INK = "#1A1A1A";

export function AdminMemberManager() {
  const [members, setMembers] = useState<AdminMemberRecord[]>([]);
  const [detail, setDetail] = useState<AdminMemberDetail | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);

  async function loadList() {
    setLoading(true);
    try {
      const rows = await getAdminMembers();
      setMembers(rows);
    } finally {
      setLoading(false);
    }
  }

  async function loadDetail(id: string) {
    setSelectedId(id);
    setDetailLoading(true);
    try {
      const row = await getAdminMemberDetail(id);
      setDetail(row);
    } finally {
      setDetailLoading(false);
    }
  }

  useEffect(() => {
    loadList();
  }, []);

  return (
    <section>
      <div style={{ marginBottom: "24px" }}>
        <h2
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "28px",
            fontWeight: 400,
          }}
        >
          Member Registry
        </h2>
        <p style={{ color: MUTED, fontSize: "14px", marginTop: "8px", lineHeight: 1.6 }}>
          SIGN IN(가입)으로 등록된 소매 회원 정보입니다. WhatsApp 번호는 배송 알림 연동
          준비용으로 저장됩니다.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(280px, 1fr) minmax(320px, 1.2fr)",
          gap: "24px",
          alignItems: "start",
        }}
      >
        <div>
          <h3
            style={{
              fontSize: "11px",
              letterSpacing: "0.2em",
              color: GOLD,
              fontWeight: 700,
              marginBottom: "12px",
            }}
          >
            REGISTERED MEMBERS ({members.length})
          </h3>
          {loading ? (
            <p style={{ color: MUTED }}>Loading...</p>
          ) : members.length === 0 ? (
            <div
              style={{
                padding: "24px",
                background: "#fff",
                border: "1px solid rgba(212,175,55,0.25)",
                textAlign: "center",
              }}
            >
              <p style={{ color: MUTED, fontSize: "13px" }}>등록된 회원이 없습니다.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {members.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => loadDetail(m.id)}
                  style={{
                    textAlign: "left",
                    padding: "14px 16px",
                    background: selectedId === m.id ? "#fffbf0" : "#fff",
                    border:
                      selectedId === m.id
                        ? `2px solid ${GOLD}`
                        : "1px solid rgba(212,175,55,0.25)",
                    cursor: "pointer",
                  }}
                >
                  <p style={{ fontWeight: 600, fontSize: "14px" }}>
                    {m.role === "BUSINESS" ? (
                      <>
                        <span style={{ color: GOLD, fontSize: "9px", marginRight: "6px" }}>
                          BUSINESS
                        </span>
                        {m.companyName ?? m.name}
                      </>
                    ) : (
                      <>
                        <span style={{ color: MUTED, fontSize: "9px", marginRight: "6px" }}>
                          RETAIL
                        </span>
                        {m.name}
                      </>
                    )}{" "}
                    <span style={{ fontSize: "11px", color: MUTED }}>({m.loginId})</span>
                  </p>
                  {m.businessRegistrationNumber && (
                    <p style={{ fontSize: "11px", color: MUTED, marginTop: "4px" }}>
                      Reg. No: {m.businessRegistrationNumber}
                      {m.businessStatus ? ` · ${m.businessStatus}` : ""}
                    </p>
                  )}
                  <p style={{ fontSize: "11px", color: MUTED, marginTop: "4px" }}>
                    {m.country} · {m.email}
                  </p>
                  {m.whatsapp && (
                    <p style={{ fontSize: "11px", color: GOLD, marginTop: "4px" }}>
                      WhatsApp: {m.whatsapp}
                      {m.whatsappNotify ? " · 알림 ON" : " · 알림 OFF"}
                    </p>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div
          style={{
            background: "#fff",
            border: "1px solid rgba(212,175,55,0.35)",
            padding: "24px",
            minHeight: "320px",
          }}
        >
          <h3
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "20px",
              marginBottom: "16px",
            }}
          >
            Member Detail
          </h3>
          {!selectedId ? (
            <p style={{ color: MUTED, fontSize: "13px" }}>왼쪽 목록에서 회원을 선택하세요.</p>
          ) : detailLoading ? (
            <p style={{ color: MUTED }}>Loading detail...</p>
          ) : !detail ? (
            <p style={{ color: "#a33" }}>상세 정보를 불러오지 못했습니다.</p>
          ) : (
            <DetailGrid detail={detail} />
          )}
        </div>
      </div>
    </section>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div style={{ marginBottom: "10px" }}>
      <p
        style={{
          fontSize: "9px",
          letterSpacing: "0.14em",
          color: MUTED,
          fontWeight: 700,
          marginBottom: "2px",
        }}
      >
        {label}
      </p>
      <p style={{ fontSize: "13px", color: INK, lineHeight: 1.4 }}>{value || "—"}</p>
    </div>
  );
}

function DetailGrid({ detail }: { detail: AdminMemberDetail }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "0 20px",
        maxHeight: "70vh",
        overflowY: "auto",
        paddingRight: "8px",
      }}
    >
      <DetailRow label="ACCOUNT TYPE" value={detail.role} />
      {detail.role === "BUSINESS" && (
        <>
          <DetailRow label="COMPANY NAME" value={detail.companyName ?? detail.name} />
          <DetailRow
            label="BUSINESS REG. NO."
            value={detail.businessRegistrationNumber}
          />
          <DetailRow label="B2B STATUS" value={detail.businessStatus ?? "—"} />
        </>
      )}
      <DetailRow label="EMAIL" value={detail.email} />
      <DetailRow label="ID" value={detail.loginId} />
      <DetailRow label="NAME" value={detail.name} />
      <DetailRow label="ENGLISH NAME" value={detail.englishName} />
      <DetailRow label="PHONETICS" value={detail.phonetics} />
      <DetailRow label="NICKNAME" value={detail.nickname} />
      <DetailRow label="GENDER" value={detail.gender} />
      <DetailRow label="COUNTRY" value={detail.country} />
      <DetailRow
        label="ADDRESS"
        value={`${detail.addressLine1 ?? ""} ${detail.addressLine2 ?? ""}`.trim()}
      />
      <DetailRow
        label="CITY / STATE / ZIP"
        value={`${detail.city ?? ""}, ${detail.stateProvince ?? ""} ${detail.zipPostal ?? (detail.noZipPostal ? "(no zip)" : "")}`}
      />
      <DetailRow
        label="TELEPHONE"
        value={
          detail.telephoneCode && detail.telephone
            ? `${detail.telephoneCode} ${detail.telephone}`
            : null
        }
      />
      <DetailRow
        label="MOBILE"
        value={
          detail.mobileCode && detail.mobilePhone
            ? `${detail.mobileCode} ${detail.mobilePhone}`
            : null
        }
      />
      <DetailRow
        label="WHATSAPP"
        value={
          <>
            <strong style={{ color: GOLD }}>{detail.whatsapp}</strong>
            <br />
            <span style={{ fontSize: "11px", color: MUTED }}>
              알림 수신: {detail.whatsappNotify ? "Yes (연동 대기)" : "No"}
            </span>
          </>
        }
      />
      <DetailRow label="DATE OF BIRTH" value={detail.dateOfBirth} />
      <DetailRow label="BIRTH CALENDAR" value={detail.birthCalendar} />
      <DetailRow label="ANNIVERSARY" value={detail.anniversary} />
      <DetailRow label="REFERRER" value={detail.referrer} />
      <DetailRow
        label="TERMS & CONSENTS"
        value={
          <>
            User Agreement: {detail.agreedToTerms ? "Yes" : "No"}
            <br />
            Privacy: {detail.agreedToPrivacyPolicy ? "Yes" : "No"}
            <br />
            Third Party: {detail.agreedToThirdParty ? "Yes" : "No"}
            <br />
            Shopping Info: {detail.agreedToShoppingInfo ? "Yes" : "No"}
            {detail.agreedToTermsAt && (
              <>
                <br />
                <span style={{ fontSize: "11px", color: MUTED }}>
                  Agreed at {new Date(detail.agreedToTermsAt).toLocaleString()}
                </span>
              </>
            )}
          </>
        }
      />
      <DetailRow
        label="REGISTERED"
        value={new Date(detail.createdAt).toLocaleString()}
      />
    </div>
  );
}
