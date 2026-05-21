"use client";

import { useCallback, useEffect } from "react";
import {
  BANGLADESH_LOGISTICS_HEADLINE,
  BANGLADESH_LOGISTICS_KEYWORDS,
  BANGLADESH_LOGISTICS_SECTIONS,
} from "@/lib/bangladesh-logistics-content";

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function RichText({ text }: { text: string }) {
  const pattern = new RegExp(
    `(${BANGLADESH_LOGISTICS_KEYWORDS.map(escapeRegExp).join("|")})`,
    "gi",
  );
  const parts = text.split(pattern);

  return (
    <>
      {parts.map((part, index) => {
        const isKeyword = BANGLADESH_LOGISTICS_KEYWORDS.some(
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

type BangladeshLogisticsFullscreenProps = {
  open: boolean;
  onClose: () => void;
};

export function BangladeshLogisticsFullscreen({
  open,
  onClose,
}: BangladeshLogisticsFullscreenProps) {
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
        aria-labelledby="bd-logistics-fs-title"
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
          <p className="sovereign-fs__badge" id="bd-logistics-fs-title">
            <span aria-hidden="true">🚢 </span>
            {BANGLADESH_LOGISTICS_HEADLINE}
          </p>
        </header>

        <div className="sovereign-fs__steps sovereign-fs__steps--sections">
          {BANGLADESH_LOGISTICS_SECTIONS.map((section) => (
            <div key={section.number} className="sovereign-fs__logistics-section">
              <div className="sovereign-fs__section-head sovereign-fs__section-head--left">
                <h2 className="sovereign-fs__section-title">
                  <span className="sovereign-fs__step-label">{section.number}.</span>{" "}
                  {section.title}
                </h2>
                {section.intro ? (
                  <p className="sovereign-fs__section-intro sovereign-fs__section-intro--left">
                    <RichText text={section.intro} />
                  </p>
                ) : null}
              </div>
              <div className="sovereign-fs__logistics-cards">
                {section.cards.map((card) => (
                  <article key={card.title} className="sovereign-fs__step">
                    <h3 className="sovereign-fs__step-heading sovereign-fs__step-heading--card">
                      <span className="sovereign-fs__keyword-inline">{card.title}</span>
                    </h3>
                    <ul className="sovereign-fs__points">
                      {card.points.map((point) => (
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
          ))}
        </div>
      </div>
    </div>
  );
}
