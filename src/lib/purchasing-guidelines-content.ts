/**
 * Purchasing Guidelines — edit per block
 * Update BLOCK_1 through BLOCK_4 below to change the cards and links.
 */

export const PURCHASING_GUIDELINES_TITLE = "Purchasing Guidelines";

export type PurchasingGuidelineBlockId = 1 | 2 | 3 | 4;

export type PurchasingGuidelineDetailView =
  | "tiered-pricing"
  | "sovereign-verified"
  | "bangladesh-logistics"
  | "shelf-life";

export type PurchasingGuidelineBlock = {
  /** Block number (1–4). Display only — do not change. */
  blockNumber: PurchasingGuidelineBlockId;
  title: string;
  paragraphs: readonly string[];
  bullets: readonly string[];
  /** Opens fullscreen guide when the title is clicked */
  detailView?: PurchasingGuidelineDetailView;
};

/** ── Block 1 ── */
export const PURCHASING_GUIDELINE_BLOCK_1: PurchasingGuidelineBlock = {
  blockNumber: 1,
  title: "How is the unit price for bulk purchases determined?",
  paragraphs: ["Click the title to view tiered pricing, MOQ, and MOA requirements."],
  bullets: [],
  detailView: "tiered-pricing",
};

/** ── Block 2 ── */
export const PURCHASING_GUIDELINE_BLOCK_2: PurchasingGuidelineBlock = {
  blockNumber: 2,
  title: "How is the genuine product authenticated?",
  paragraphs: ["Click the title to view the SOVEREIGN 3-Step Verification System."],
  bullets: [],
  detailView: "sovereign-verified",
};

/** ── Block 3 ── */
export const PURCHASING_GUIDELINE_BLOCK_3: PurchasingGuidelineBlock = {
  blockNumber: 3,
  title: "How do I read shelf life and expiration dates on Korean cosmetics?",
  paragraphs: ["Click the title to view the Shelf Life & Expiration Date Guide."],
  bullets: [],
  detailView: "shelf-life",
};

/** ── Block 4 ── */
export const PURCHASING_GUIDELINE_BLOCK_4: PurchasingGuidelineBlock = {
  blockNumber: 4,
  title: "What are the shipping and logistics options to Bangladesh?",
  paragraphs: [
    "Click the title to view the Bangladesh Logistics & Shipping Guide.",
  ],
  bullets: [],
  detailView: "bangladesh-logistics",
};

/** Render order (blocks 1 → 4) */
export const PURCHASING_GUIDELINE_BLOCKS: readonly PurchasingGuidelineBlock[] = [
  PURCHASING_GUIDELINE_BLOCK_1,
  PURCHASING_GUIDELINE_BLOCK_2,
  PURCHASING_GUIDELINE_BLOCK_3,
  PURCHASING_GUIDELINE_BLOCK_4,
];

export function getPurchasingGuidelineBlock(
  blockNumber: PurchasingGuidelineBlockId,
): PurchasingGuidelineBlock {
  return PURCHASING_GUIDELINE_BLOCKS[blockNumber - 1];
}
