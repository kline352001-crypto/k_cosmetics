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
  title: "How do I pay with Taka through our local partner bank?",
  paragraphs: [
    "You can conveniently make purchases via Takka and pay for all items through the local partner's bank account.",
    "This site is jointly produced and operated by a Bangladeshi partner and Korea's K-BD-NEXUS, and the relationship is governed by contractual terms in accordance with local laws.",
  ],
  bullets: [],
  detailView: "tiered-pricing",
};

/** ── Block 2 ── */
export const PURCHASING_GUIDELINE_BLOCK_2: PurchasingGuidelineBlock = {
  blockNumber: 2,
  title: "How is the genuine product authenticated?",
  paragraphs: [
    "Every shipment is backed by our SOVEREIGN 3-Step Verification System so your buyers receive authentic K-Beauty only.",
  ],
  bullets: [],
  detailView: "sovereign-verified",
};

/** ── Block 3 ── */
export const PURCHASING_GUIDELINE_BLOCK_3: PurchasingGuidelineBlock = {
  blockNumber: 3,
  title: "How do I read shelf life and expiration dates on Korean cosmetics?",
  paragraphs: [
    "Korean cosmetics use manufacture and expiration dates that differ from many markets — learn how to read them before you stock.",
  ],
  bullets: [],
  detailView: "shelf-life",
};

/** ── Block 4 ── */
export const PURCHASING_GUIDELINE_BLOCK_4: PurchasingGuidelineBlock = {
  blockNumber: 4,
  title: "What are the shipping and logistics options to Bangladesh?",
  paragraphs: [
    "We offer air and sea options to Bangladesh with transparent landed-cost planning for wholesale partners.",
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
