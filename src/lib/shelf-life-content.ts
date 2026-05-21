/**
 * Block 4 fullscreen — Shelf Life & Expiration
 * Edit this file to update the fullscreen guide.
 */

export const SHELF_LIFE_HEADLINE = "SHELF LIFE & EXPIRATION DATE GUIDE";

export type ShelfLifePoint = {
  label: string;
  text: string;
};

export type ShelfLifeCard = {
  title: string;
  points: readonly ShelfLifePoint[];
};

export type ShelfLifeExample = {
  marking: string;
  reading: string;
};

export type ShelfLifeSection = {
  number: 1 | 2 | 3;
  title: string;
  intro: string;
  cards: readonly ShelfLifeCard[];
  examples?: readonly ShelfLifeExample[];
};

export const SHELF_LIFE_SECTIONS: readonly ShelfLifeSection[] = [
  {
    number: 1,
    title: "Standard Korean Cosmetic Markings",
    intro:
      "Korean cosmetics utilize specific terminologies for manufacturing and expiration dates. Please refer to the guide below to correctly verify your stock.",
    cards: [
      {
        title: "Manufacturing Date (MFD)",
        points: [
          {
            label: "Meaning",
            text: "The date the product was produced. On Korean packaging this is commonly shown as MFD (Manufacturing Date) alongside the production date.",
          },
        ],
      },
      {
        title: "Expiration Date (EXP)",
        points: [
          {
            label: "Meaning",
            text: "The ultimate expiration or use-by date. On Korean packaging this is commonly shown as EXP (Expiry Date) or an explicit use-by date.",
          },
        ],
      },
    ],
    examples: [
      {
        marking: "2026.05.20 — MFD",
        reading: "Manufactured on May 20, 2026",
      },
      {
        marking: "2029.05.19 — EXP",
        reading: "Expires on May 19, 2029",
      },
    ],
  },
  {
    number: 2,
    title: "General Shelf Life Standards",
    intro:
      "As a premium B2B platform, we strictly guarantee that all products supplied have ample shelf life remaining.",
    cards: [
      {
        title: "Before Opening",
        points: [
          {
            label: "Standard",
            text: "Generally 30 to 36 months from the date of manufacture.",
          },
        ],
      },
      {
        title: "After Opening / PAO",
        points: [
          {
            label: "Standard",
            text: "Generally 12 months. Look for the open jar icon on the packaging indicating the Period After Opening (e.g., 12M).",
          },
        ],
      },
    ],
  },
  {
    number: 3,
    title: "Guidelines for International Distributors",
    intro: "",
    cards: [
      {
        title: "Inventory Rotation",
        points: [
          {
            label: "Recommendation",
            text: "We recommend practicing FIFO (First-In, First-Out) inventory management to optimize product freshness in the local market.",
          },
        ],
      },
      {
        title: "Storage Conditions",
        points: [
          {
            label: "Recommendation",
            text: "To preserve the absolute quality and integrity of K-Beauty products, keep them stored in a cool, dry place away from direct sunlight (Recommended temperature: 15°C–25°C).",
          },
        ],
      },
    ],
  },
] as const;

export const SHELF_LIFE_KEYWORDS = [
  "MFD",
  "EXP",
  "FIFO",
  "PAO",
  "K-Beauty",
  "12M",
] as const;
