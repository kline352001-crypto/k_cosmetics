"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="ko">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FDF2F2",
          color: "#1A1A1A",
          fontFamily: "system-ui, sans-serif",
          padding: "40px",
          textAlign: "center",
        }}
      >
        <h2 style={{ fontSize: "24px", marginBottom: "12px" }}>Application Error</h2>
        <p style={{ fontSize: "14px", color: "#888", marginBottom: "24px" }}>
          {error.message || "A critical error occurred."}
        </p>
        <button
          type="button"
          onClick={() => reset()}
          style={{
            padding: "12px 28px",
            background: "#D4AF37",
            color: "#fff",
            border: "none",
            fontSize: "12px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Reload
        </button>
      </body>
    </html>
  );
}
