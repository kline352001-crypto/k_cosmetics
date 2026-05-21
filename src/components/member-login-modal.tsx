"use client";

import React, { useEffect, useState } from "react";
import { loginRetailMember } from "@/app/actions";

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
  padding: "12px 14px",
  border: "1px solid rgba(212,175,55,0.35)",
  background: ROSE,
  fontSize: "14px",
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "'DM Sans', sans-serif",
};

function LogInNavIcon({ size = 20 }: { size?: number }) {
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
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <path d="M10 12H3" />
      <path d="m7 9-4 3 4 3" />
    </svg>
  );
}

export function MemberLoginModal({
  onClose,
  onSwitchToSignup,
}: {
  onClose: () => void;
  onSwitchToSignup: () => void;
}) {
  const [loginOrEmail, setLoginOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, submitting]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    const result = await loginRetailMember({ loginOrEmail, password });
    setSubmitting(false);
    if (result.success) {
      if (typeof window !== "undefined") {
        sessionStorage.setItem("kbn_member_id", result.memberId);
        sessionStorage.setItem("kbn_member_name", result.name);
      }
      setSuccess(`환영합니다, ${result.name}님.`);
      setTimeout(onClose, 1600);
    } else {
      setError(result.error);
    }
  }

  return (
    <div
      role="presentation"
      onClick={() => !submitting && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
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
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "420px",
          background: "#fff",
          border: "1px solid rgba(212,175,55,0.4)",
          boxShadow: "0 24px 60px rgba(26,26,26,0.18)",
          padding: "32px 28px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "44px",
              height: "44px",
              borderRadius: "50%",
              background: "rgba(212,175,55,0.12)",
              color: GOLD,
            }}
          >
            <LogInNavIcon />
          </span>
          <div>
            <h2
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: "26px",
                fontWeight: 400,
                margin: 0,
              }}
            >
              LOG IN
            </h2>
            <p style={{ fontSize: "12px", color: MUTED, margin: "4px 0 0" }}>
              ID 또는 이메일로 로그인
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "14px" }}>
            <label style={labelStyle}>ID OR EMAIL *</label>
            <input
              value={loginOrEmail}
              onChange={(e) => setLoginOrEmail(e.target.value)}
              style={inputStyle}
              autoComplete="username"
            />
          </div>
          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>PASSWORD *</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
              autoComplete="current-password"
            />
          </div>
          {error && (
            <p style={{ color: "#a33", fontSize: "13px", marginBottom: "12px" }}>{error}</p>
          )}
          {success && (
            <p
              style={{
                color: INK,
                fontSize: "13px",
                marginBottom: "12px",
                padding: "8px",
                background: "rgba(212,175,55,0.12)",
                borderLeft: `3px solid ${GOLD}`,
              }}
            >
              {success}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            style={{
              width: "100%",
              padding: "13px",
              background: submitting ? MUTED : `linear-gradient(135deg, ${GOLD} 0%, #c9a227 100%)`,
              color: "#fff",
              border: "none",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.15em",
              cursor: submitting ? "wait" : "pointer",
            }}
          >
            {submitting ? "SIGNING IN..." : "ENTER PORTAL"}
          </button>
        </form>

        <p style={{ fontSize: "11px", color: MUTED, textAlign: "center", marginTop: "16px" }}>
          New to K-BD-NEXUS?{" "}
          <button
            type="button"
            onClick={onSwitchToSignup}
            style={{
              background: "none",
              border: "none",
              color: GOLD,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            SIGN IN (Register)
          </button>
        </p>
        <button
          type="button"
          onClick={onClose}
          style={{
            marginTop: "12px",
            width: "100%",
            padding: "10px",
            background: "transparent",
            border: "1px solid rgba(212,175,55,0.35)",
            fontSize: "10px",
            fontWeight: 700,
            letterSpacing: "0.12em",
            color: MUTED,
            cursor: "pointer",
          }}
        >
          CLOSE
        </button>
      </div>
    </div>
  );
}
