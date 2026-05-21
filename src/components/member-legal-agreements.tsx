"use client";

import React from "react";
import {
  PRIVACY_POLICY_TEXT,
  SHOPPING_INFO_CONSENT_TEXT,
  TERMS_AND_CONDITIONS_TEXT,
  THIRD_PARTY_DISCLOSURE_TEXT,
} from "@/lib/legal-content";
import type { MemberLegalConsent } from "@/lib/member-types";

const GOLD = "#D4AF37";
const MUTED = "#888";
const INK = "#1A1A1A";

const scrollBoxStyle: React.CSSProperties = {
  width: "100%",
  height: "160px",
  overflowY: "auto",
  padding: "12px 14px",
  border: "1px solid rgba(0,0,0,0.15)",
  background: "#fafafa",
  fontSize: "11px",
  lineHeight: 1.55,
  color: "#444",
  whiteSpace: "pre-wrap",
  boxSizing: "border-box",
};

function LegalBlock({
  title,
  body,
  yesLabel,
  checked,
  onChange,
}: {
  title: string;
  body: string;
  yesLabel: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div style={{ marginBottom: "20px" }}>
      <p style={{ fontSize: "12px", fontWeight: 700, color: INK, marginBottom: "8px" }}>
        {title}
      </p>
      <div style={scrollBoxStyle}>{body}</div>
      <label
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: "8px",
          marginTop: "10px",
          fontSize: "12px",
          cursor: "pointer",
        }}
      >
        <span>{yesLabel}</span>
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span style={{ fontWeight: 600 }}>Yes</span>
      </label>
    </div>
  );
}

export function MemberLegalAgreements({
  consent,
  onChange,
}: {
  consent: MemberLegalConsent;
  onChange: (next: MemberLegalConsent) => void;
}) {
  function patch(partial: Partial<MemberLegalConsent>) {
    onChange({ ...consent, ...partial });
  }

  function setMaster(checked: boolean) {
    onChange({
      ...consent,
      agreedMaster: checked,
      agreedUserAgreement: checked,
      agreedPrivacyPolicy: checked,
      agreedThirdParty: checked,
      agreedShoppingInfo: checked,
    });
  }

  return (
    <div
      style={{
        border: "1px solid rgba(212,175,55,0.35)",
        padding: "20px",
        background: "#fff",
      }}
    >
      <label
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: "10px",
          fontSize: "12px",
          lineHeight: 1.5,
          cursor: "pointer",
          marginBottom: "16px",
          fontWeight: 600,
        }}
      >
        <input
          type="checkbox"
          checked={consent.agreedMaster}
          onChange={(e) => setMaster(e.target.checked)}
          style={{ marginTop: "3px" }}
        />
        Agree to Terms of Use, Privacy Policy, and subscription for shopping information.
        (required)
      </label>

      <LegalBlock
        title="Terms and Conditions (required)"
        body={TERMS_AND_CONDITIONS_TEXT}
        yesLabel="I have read and agree to the user agreement."
        checked={consent.agreedUserAgreement}
        onChange={(v) => patch({ agreedUserAgreement: v, agreedMaster: false })}
      />

      <LegalBlock
        title="Privacy Policy (required)"
        body={PRIVACY_POLICY_TEXT}
        yesLabel="I have read and agree to the privacy policy."
        checked={consent.agreedPrivacyPolicy}
        onChange={(v) => patch({ agreedPrivacyPolicy: v, agreedMaster: false })}
      />

      <LegalBlock
        title="Sharing Information with Third Parties (required for registration)"
        body={THIRD_PARTY_DISCLOSURE_TEXT}
        yesLabel="Do you agree to share your personal information with third parties?"
        checked={consent.agreedThirdParty}
        onChange={(v) => patch({ agreedThirdParty: v, agreedMaster: false })}
      />

      <p style={{ fontSize: "12px", fontWeight: 700, color: INK, marginBottom: "8px" }}>
        Agree to receive shopping information (required)
      </p>
      <div style={scrollBoxStyle}>{SHOPPING_INFO_CONSENT_TEXT}</div>
      <label
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: "8px",
          marginTop: "10px",
          fontSize: "12px",
          cursor: "pointer",
        }}
      >
        <span>Do you agree to receive e-mails?</span>
        <input
          type="checkbox"
          checked={consent.agreedShoppingInfo}
          onChange={(e) =>
            patch({ agreedShoppingInfo: e.target.checked, agreedMaster: false })
          }
        />
        <span style={{ fontWeight: 600 }}>Accept</span>
      </label>
    </div>
  );
}
