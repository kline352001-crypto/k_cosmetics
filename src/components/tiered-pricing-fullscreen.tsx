"use client";

import { useCallback, useEffect } from "react";
import {
  TIERED_PRICING_HEADLINE,
  TIERED_PRICING_INTRO,
  TIERED_PRICING_KEYWORDS,
  TIERED_PRICING_REQUIREMENTS,
  TIERED_PRICING_SECTION_INTRO,
  TIERED_PRICING_SECTION_TITLE,
} from "@/lib/tiered-pricing-content";

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function RichText({ text }: { text: string }) {
  const pattern = new RegExp(
    `(${TIERED_PRICING_KEYWORDS.map(escapeRegExp).join("|")})`,
    "gi",
  );
  const parts = text.split(pattern);

  return (
    <>
      {parts.map((part, index) => {
        const isKeyword = TIERED_PRICING_KEYWORDS.some(
          (kw) => kw.toLowerCase() === part.toLowerCase(),
        );
        return isKeyword ? (
          <span key={`${part}-${index}`} className="sovereign-fs__keyword">
            {part}
          </span>
        ) : (
          <span key={`t-${index}`}>{part}</span>
        );
      })}
    </>
  );
}

type TieredPricingFullscreenProps = {
  open: boolean;
  onClose: () => void;
};

export function TieredPricingFullscreen({ open, onClose }: TieredPricingFullscreenProps) {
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
    <div className="sovereign-fs" role="presentation" onClick={onClose}>
      <div
        className="sovereign-fs__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tiered-pricing-fs-title"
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
          <p className="sovereign-fs__badge" id="tiered-pricing-fs-title">
            <span aria-hidden="true">💳 </span>
            {TIERED_PRICING_HEADLINE}
          </p>
          <p className="sovereign-fs__intro">
            <RichText text={TIERED_PRICING_INTRO} />
          </p>
        </header>

        <div className="sovereign-fs__section-head">
          <h2 className="sovereign-fs__section-title">
            <span aria-hidden="true">🔍 </span>
            {TIERED_PRICING_SECTION_TITLE}
          </h2>
          <p className="sovereign-fs__section-intro">
            <RichText text={TIERED_PRICING_SECTION_INTRO} />
          </p>
        </div>

        <div className="sovereign-fs__steps">
          {TIERED_PRICING_REQUIREMENTS.map((req) => (
            <article key={req.number} className="sovereign-fs__step">
              <h3 className="sovereign-fs__step-heading">
                <span className="sovereign-fs__step-label">{req.number}.</span>{" "}
                <span className="sovereign-fs__keyword">{req.acronym}</span>{" "}
                <span className="sovereign-fs__step-suffix">({req.fullName})</span>
              </h3>
              <ul className="sovereign-fs__points">
                <li>
                  <strong className="sovereign-fs__point-label">What it means:</strong>{" "}
                  <RichText text={req.whatItMeans} />
                </li>
                <li>
                  <strong className="sovereign-fs__point-label">Why it matters:</strong>{" "}
                  <RichText text={req.whyItMatters} />
                </li>
              </ul>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
