"use client";

import { useCallback, useEffect } from "react";
import {
  SHELF_LIFE_HEADLINE,
  SHELF_LIFE_KEYWORDS,
  SHELF_LIFE_SECTIONS,
} from "@/lib/shelf-life-content";

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function RichText({ text }: { text: string }) {
  const pattern = new RegExp(
    `(${SHELF_LIFE_KEYWORDS.map(escapeRegExp).join("|")})`,
    "g",
  );
  const parts = text.split(pattern);

  return (
    <>
      {parts.map((part, index) =>
        (SHELF_LIFE_KEYWORDS as readonly string[]).includes(part) ? (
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

type ShelfLifeFullscreenProps = {
  open: boolean;
  onClose: () => void;
};

export function ShelfLifeFullscreen({ open, onClose }: ShelfLifeFullscreenProps) {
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
        aria-labelledby="shelf-life-fs-title"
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
          <p className="sovereign-fs__badge" id="shelf-life-fs-title">
            <span aria-hidden="true">📅 </span>
            {SHELF_LIFE_HEADLINE}
          </p>
        </header>

        <div className="sovereign-fs__steps sovereign-fs__steps--sections">
          {SHELF_LIFE_SECTIONS.map((section) => (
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

              {section.examples && section.examples.length > 0 ? (
                <div className="sovereign-fs__examples">
                  <p className="sovereign-fs__examples-label">Example Reading</p>
                  <ul className="sovereign-fs__examples-list">
                    {section.examples.map((ex) => (
                      <li key={ex.marking}>
                        <span className="sovereign-fs__example-marking">
                          <RichText text={ex.marking} />
                        </span>
                        <span className="sovereign-fs__example-arrow" aria-hidden="true">
                          →
                        </span>
                        <span className="sovereign-fs__example-reading">{ex.reading}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
