"use client";

import { useEffect } from "react";

const ROSE = "#FDF2F2";
const GOLD = "#D4AF37";
const INK = "#1A1A1A";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: ROSE,
        color: INK,
        fontFamily: "'DM Sans', sans-serif",
        padding: "40px",
        textAlign: "center",
      }}
    >
      <p
        style={{
          fontSize: "11px",
          letterSpacing: "0.3em",
          color: GOLD,
          fontWeight: 700,
          marginBottom: "16px",
        }}
      >
        K-BEAUTY PREMIUM
      </p>
      <h2
        style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: "28px",
          fontWeight: 400,
          marginBottom: "12px",
        }}
      >
        Something went wrong
      </h2>
      <p style={{ fontSize: "14px", color: "#888", maxWidth: "420px", marginBottom: "24px" }}>
        {error.message || "An unexpected error occurred."}
      </p>
      <button
        type="button"
        onClick={() => reset()}
        style={{
          padding: "12px 28px",
          background: GOLD,
          color: "#fff",
          border: "none",
          fontSize: "12px",
          fontWeight: 700,
          letterSpacing: "0.15em",
          cursor: "pointer",
        }}
      >
        TRY AGAIN
      </button>
    </div>
  );
}
