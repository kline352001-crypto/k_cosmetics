"use client";

import { Fragment } from "react";

const FEATURE_BOXES = [
  "Purchase of a single item is possible",
  "Available for general consumers",
  "Bulk purchases by wholesalers and retailers",
  "Group purchasing available",
  "New product development agreements with Korean manufacturers possible",
  "Consultation on official distributor registration for the Korean manufacturer",
] as const;

const AUTHENTICITY_BOXES = [
  "Attachment of our genuine product authentication QR code",
  "Official export declaration from Korea",
  "Official import declaration from Bangladesh",
  "Direct transaction with buyer in Korea",
  "Compensation for damages based on manufacturer's warranty",
  "Real-time delivery information provided via WhatsApp",
] as const;

const PROCESS_STEPS = [
  "Online order & payment to Bangladesh partner",
  "Deposit confirmation to Seoul",
  "Product purchase & export declaration (Korea)",
  "International shipping",
  "Import declaration (Bangladesh)",
  "Local delivery by Bangladesh partner",
  "Delivery to consumer",
] as const;

const CARDS = [
  {
    type: "boxes" as const,
    label: "01",
    title: "From general consumers to businesses",
    items: FEATURE_BOXES,
    listLabel: "Purchase and partnership options",
  },
  {
    type: "boxes" as const,
    label: "02",
    title: "Authenticity Verification, Official Import/Export",
    items: AUTHENTICITY_BOXES,
    listLabel: "Authenticity and import-export guarantees",
  },
  {
    type: "process" as const,
    label: "03",
    title: "Our Process",
    steps: PROCESS_STEPS,
  },
] as const;

function ShowcaseCardContent({
  card,
}: {
  card: (typeof CARDS)[number];
}) {
  if (card.type === "boxes") {
    return (
      <div className="hero-showcase__frame hero-showcase__frame--process">
        <h2 className="hero-showcase__title">{card.title}</h2>
        <div
          className="hero-showcase__flow hero-showcase__flow--boxes"
          role="list"
          aria-label={card.listLabel}
        >
          {card.items.map((item, index) => (
            <div key={item} className="hero-showcase__flow-step" role="listitem">
              <span className="hero-showcase__flow-num">{index + 1}</span>
              <span className="hero-showcase__flow-label">{item}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (card.type === "process") {
    return (
      <div className="hero-showcase__frame hero-showcase__frame--process">
        <h2 className="hero-showcase__title">{card.title}</h2>
        <div className="hero-showcase__flow" role="list" aria-label="Order to delivery process">
          {card.steps.map((step, index) => (
            <Fragment key={step}>
              <div className="hero-showcase__flow-step" role="listitem">
                <span className="hero-showcase__flow-num">{index + 1}</span>
                <span className="hero-showcase__flow-label">{step}</span>
              </div>
              {index < card.steps.length - 1 ? (
                <div className="hero-showcase__flow-arrow" aria-hidden="true">
                  <span className="hero-showcase__flow-arrow-icon">↓</span>
                </div>
              ) : null}
            </Fragment>
          ))}
        </div>
      </div>
    );
  }

  return null;
}

export function HeroShowcaseTrio() {
  return (
    <section className="hero-showcase" aria-label="Platform highlights">
      <div className="hero-showcase__inner">
        <div className="hero-showcase__grid">
          {CARDS.map((card) => (
            <article key={card.label} className="hero-showcase__card">
              <div className="hero-showcase__card-glow" aria-hidden />
              <ShowcaseCardContent card={card} />
            </article>
          ))}
        </div>
        <div className="hero-showcase__divider" aria-hidden="true">
          <span className="hero-showcase__divider-line" />
          <span className="hero-showcase__divider-gem" />
          <span className="hero-showcase__divider-line" />
        </div>
      </div>
    </section>
  );
}
