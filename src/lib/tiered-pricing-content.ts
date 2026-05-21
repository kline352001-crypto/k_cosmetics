/**
 * Block 1 fullscreen — Tiered Pricing / MOQ / MOA
 * Edit this file to update the fullscreen guide.
 */

export const TIERED_PRICING_HEADLINE = "Tiered Pricing Based on Order Volume";

export const TIERED_PRICING_INTRO =
  "Our pricing is strictly volume-dependent. Higher order volumes unlock deeper discount tiers. Final unit prices are verified and locked based on the manufacturer's structural requirements: MOQ and MOA.";

export const TIERED_PRICING_SECTION_TITLE = "Understanding Manufacturer Requirements";

export const TIERED_PRICING_SECTION_INTRO =
  "To qualify for premium factory-direct pricing, wholesale orders must satisfy at least one of the following global trade standards set by Korean cosmetic manufacturers:";

export type TieredPricingRequirement = {
  number: 1 | 2;
  acronym: string;
  fullName: string;
  whatItMeans: string;
  whyItMatters: string;
};

export const TIERED_PRICING_REQUIREMENTS: readonly TieredPricingRequirement[] = [
  {
    number: 1,
    acronym: "MOQ",
    fullName: "Minimum Order Quantity",
    whatItMeans:
      "The absolute minimum number of units required per individual product (SKU) for a single production or order run.",
    whyItMatters:
      "Manufacturers require a baseline volume to initiate production lines and packaging. Orders meeting or exceeding the product-specific MOQ unlock the first tier of factory-direct pricing.",
  },
  {
    number: 2,
    acronym: "MOA",
    fullName: "Minimum Order Amount",
    whatItMeans:
      "The minimum total monetary value required for the entire purchase order, regardless of individual product quantities.",
    whyItMatters:
      "If you wish to curate a diverse portfolio of different K-Beauty products without hitting the strict MOQ for a single item, your total cart invoice must meet the manufacturer's designated MOA to validate wholesale processing and international shipping logistics.",
  },
] as const;

export const TIERED_PRICING_KEYWORDS = [
  "MOQ",
  "MOA",
  "SKU",
  "factory-direct",
  "K-Beauty",
] as const;
