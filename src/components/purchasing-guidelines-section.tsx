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
} from "@/lib/purchasing-guidelines-content";

function GuidelineBlockCard({
  block,
  onOpenDetail,
}: {
  block: PurchasingGuidelineBlock;
  onOpenDetail?: (view: NonNullable<PurchasingGuidelineBlock["detailView"]>) => void;
}) {
  const hasBullets = block.bullets.length > 0;
  const hasParagraphs = block.paragraphs.length > 0;
  const isClickable = block.detailView != null && onOpenDetail != null;

  return (
    <article
      className="purchasing-guidelines__block"
      aria-labelledby={`purchasing-guideline-block-${block.blockNumber}-title`}
      data-block-number={block.blockNumber}
    >
      <div className="purchasing-guidelines__block-glow" aria-hidden />
      <span className="purchasing-guidelines__block-num" aria-hidden="true">
        {String(block.blockNumber).padStart(2, "0")}
      </span>
      <div className="purchasing-guidelines__block-inner">
        {isClickable ? (
          <button
            type="button"
            id={`purchasing-guideline-block-${block.blockNumber}-title`}
            className="purchasing-guidelines__block-title purchasing-guidelines__block-title--link"
            onClick={() => onOpenDetail(block.detailView!)}
          >
            {block.title}
          </button>
        ) : (
          <h3
            id={`purchasing-guideline-block-${block.blockNumber}-title`}
            className="purchasing-guidelines__block-title"
          >
            {block.title}
          </h3>
        )}
        {hasParagraphs ? (
          <div className="purchasing-guidelines__block-body">
            {block.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        ) : null}
        {hasBullets ? (
          <ul className="purchasing-guidelines__block-list">
            {block.bullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}

export function PurchasingGuidelinesSection() {
  const [activeDetail, setActiveDetail] =
    useState<PurchasingGuidelineBlock["detailView"]>(null);

  function handleOpenDetail(view: NonNullable<PurchasingGuidelineBlock["detailView"]>) {
    setActiveDetail(view);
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
          </header>
          <div className="purchasing-guidelines__grid">
            {PURCHASING_GUIDELINE_BLOCKS.map((block) => (
              <GuidelineBlockCard
                key={block.blockNumber}
                block={block}
                onOpenDetail={handleOpenDetail}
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
