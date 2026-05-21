"use client";

import { useCallback, useEffect } from "react";
import {
  SOVEREIGN_VERIFIED_HEADLINE,
  SOVEREIGN_VERIFIED_INTRO,
  SOVEREIGN_VERIFIED_KEYWORDS,
  SOVEREIGN_VERIFIED_STEPS,
  SOVEREIGN_VERIFIED_TAGLINE,
} from "@/lib/sovereign-verified-content";

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function RichText({ text }: { text: string }) {
  const pattern = new RegExp(
    `(${SOVEREIGN_VERIFIED_KEYWORDS.map(escapeRegExp).join("|")})`,
    "g",
  );
  const parts = text.split(pattern);

  return (
    <>
      {parts.map((part, index) =>
        (SOVEREIGN_VERIFIED_KEYWORDS as readonly string[]).includes(part) ? (
          <span key={`${part}-${index}`} className="sovereign-fs__keyword">
            {part}
          </span>
        ) : (
          <span key={`t-${index}`}>{part}</span>
        ),
      )}
    </>
  );
}

type SovereignVerifiedFullscreenProps = {
  open: boolean;
  onClose: () => void;
};

export function SovereignVerifiedFullscreen({
  open,
  onClose,
}: SovereignVerifiedFullscreenProps) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    },
    [onClose],
  );

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, handleKeyDown]);

  if (!open) return null;

  return (
    <div
      className="sovereign-fs"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="sovereign-fs__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sovereign-fs-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="sovereign-fs__close"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>

        <header className="sovereign-fs__hero">
          <p className="sovereign-fs__badge" id="sovereign-fs-title">
            <span aria-hidden="true">🛡️ </span>
            {SOVEREIGN_VERIFIED_HEADLINE}
          </p>
          <p className="sovereign-fs__tagline">&ldquo;{SOVEREIGN_VERIFIED_TAGLINE}&rdquo;</p>
          <p className="sovereign-fs__intro">
            <RichText text={SOVEREIGN_VERIFIED_INTRO} />
          </p>
        </header>

        <div className="sovereign-fs__steps">
          {SOVEREIGN_VERIFIED_STEPS.map((step) => (
            <article key={step.stepNumber} className="sovereign-fs__step">
              <h2 className="sovereign-fs__step-heading">
                <span className="sovereign-fs__step-label">STEP {step.stepNumber}.</span>{" "}
                <span className="sovereign-fs__keyword">{step.titleKeyword}</span>{" "}
                <span className="sovereign-fs__step-suffix">{step.titleSuffix}</span>
              </h2>
              <p className="sovereign-fs__step-intro">
                <RichText text={step.intro} />
              </p>
              <ul className="sovereign-fs__points">
                {step.points.map((point) => (
                  <li key={point.label}>
                    <strong className="sovereign-fs__point-label">{point.label}:</strong>{" "}
                    <RichText text={point.text} />
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
