"use client";

import { useState } from "react";
import { SovereignVerifiedFullscreen } from "@/components/sovereign-verified-fullscreen";
import { BangladeshLogisticsFullscreen } from "@/components/bangladesh-logistics-fullscreen";
import { ShelfLifeFullscreen } from "@/components/shelf-life-fullscreen";
import { TieredPricingFullscreen } from "@/components/tiered-pricing-fullscreen";
import {
  PURCHASING_GUIDELINE_BLOCKS,
  PURCHASING_GUIDELINES_TITLE,
  type PurchasingGuidelineBlock,
  type PurchasingGuidelineBlockId,
  type PurchasingGuidelineDetailView,
} from "@/lib/purchasing-guidelines-content";

const DETAIL_CTA: Record<PurchasingGuidelineDetailView, string> = {
  "tiered-pricing": "View tiered pricing, MOQ & MOA guide",
  "sovereign-verified": "View SOVEREIGN 3-Step Verification guide",
  "shelf-life": "View shelf life & expiration guide",
  "bangladesh-logistics": "View Bangladesh logistics & shipping guide",
};

function GuidelineBlockCard({
  block,
  isExpanded,
  onToggle,
  onOpenDetail,
}: {
  block: PurchasingGuidelineBlock;
  isExpanded: boolean;
  onToggle: () => void;
  onOpenDetail: (view: PurchasingGuidelineDetailView) => void;
}) {
  const hasBody =
    block.paragraphs.length > 0 || block.bullets.length > 0 || block.detailView != null;
  const panelId = `purchasing-guideline-panel-${block.blockNumber}`;

  return (
    <article
      className={`purchasing-guidelines__block${isExpanded ? " purchasing-guidelines__block--expanded" : ""}`}
      data-block-number={block.blockNumber}
    >
      <div className="purchasing-guidelines__block-glow" aria-hidden />
      <span className="purchasing-guidelines__block-num" aria-hidden="true">
        {String(block.blockNumber).padStart(2, "0")}
      </span>
      <div className="purchasing-guidelines__block-inner">
        <button
          type="button"
          id={`purchasing-guideline-block-${block.blockNumber}-title`}
          className="purchasing-guidelines__block-title purchasing-guidelines__block-title--toggle"
          aria-expanded={isExpanded}
          aria-controls={hasBody ? panelId : undefined}
          onClick={onToggle}
        >
          <span className="purchasing-guidelines__block-title-text">{block.title}</span>
          <span className="purchasing-guidelines__block-chevron" aria-hidden>
            {isExpanded ? "−" : "+"}
          </span>
        </button>

        {isExpanded && hasBody ? (
          <div
            id={panelId}
            className="purchasing-guidelines__block-panel"
            role="region"
            aria-labelledby={`purchasing-guideline-block-${block.blockNumber}-title`}
          >
            {block.paragraphs.length > 0 ? (
              <div className="purchasing-guidelines__block-body">
                {block.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            ) : null}
            {block.bullets.length > 0 ? (
              <ul className="purchasing-guidelines__block-list">
                {block.bullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
            {block.detailView ? (
              <button
                type="button"
                className="purchasing-guidelines__detail-btn"
                onClick={() => onOpenDetail(block.detailView!)}
              >
                {DETAIL_CTA[block.detailView]}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}

export function PurchasingGuidelinesSection() {
  const [expandedBlock, setExpandedBlock] =
    useState<PurchasingGuidelineBlockId | null>(null);
  const [activeDetail, setActiveDetail] = useState<PurchasingGuidelineDetailView | null>(
    null
  );

  function handleToggle(blockNumber: PurchasingGuidelineBlockId) {
    setExpandedBlock((prev) => (prev === blockNumber ? null : blockNumber));
  }

  return (
    <>
      <section
        className="purchasing-guidelines"
        aria-labelledby="purchasing-guidelines-title"
      >
        <div className="purchasing-guidelines__inner">
          <header className="purchasing-guidelines__head">
            <h2 id="purchasing-guidelines-title" className="purchasing-guidelines__title">
              {PURCHASING_GUIDELINES_TITLE}
            </h2>
            <p className="purchasing-guidelines__hint">
              Select a topic to read the guidelines.
            </p>
          </header>
          <div className="purchasing-guidelines__grid">
            {PURCHASING_GUIDELINE_BLOCKS.map((block) => (
              <GuidelineBlockCard
                key={block.blockNumber}
                block={block}
                isExpanded={expandedBlock === block.blockNumber}
                onToggle={() => handleToggle(block.blockNumber)}
                onOpenDetail={setActiveDetail}
              />
            ))}
          </div>
        </div>
      </section>

      <ShelfLifeFullscreen
        open={activeDetail === "shelf-life"}
        onClose={() => setActiveDetail(null)}
      />
      <BangladeshLogisticsFullscreen
        open={activeDetail === "bangladesh-logistics"}
        onClose={() => setActiveDetail(null)}
      />
      <TieredPricingFullscreen
        open={activeDetail === "tiered-pricing"}
        onClose={() => setActiveDetail(null)}
      />
      <SovereignVerifiedFullscreen
        open={activeDetail === "sovereign-verified"}
        onClose={() => setActiveDetail(null)}
      />
    </>
  );
}
