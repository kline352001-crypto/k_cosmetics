/**
 * Block 2 fullscreen — SOVEREIGN VERIFIED SYSTEM
 * Edit this file to update the fullscreen guide.
 */

export const SOVEREIGN_VERIFIED_HEADLINE = "SOVEREIGN VERIFIED SYSTEM";

export const SOVEREIGN_VERIFIED_TAGLINE =
  "100% K-Beauty Originality Guaranteed by k-bd-nexus Premium Excellence";

export const SOVEREIGN_VERIFIED_INTRO =
  "The SOVEREIGN platform provides our elite Bangladeshi partners with a flawless distribution network completely free of counterfeit risks. Safeguard your business and secure your supply chain through our rigorous 3-Step Verification System.";

export type SovereignVerifiedPoint = {
  label: string;
  text: string;
};

export type SovereignVerifiedStep = {
  stepNumber: "01" | "02" | "03";
  titleKeyword: string;
  titleSuffix: string;
  intro: string;
  points: readonly SovereignVerifiedPoint[];
};

export const SOVEREIGN_VERIFIED_STEPS: readonly SovereignVerifiedStep[] = [
  {
    stepNumber: "01",
    titleKeyword: "VERIFY HUB",
    titleSuffix: "(Real-Time Product Authentication)",
    intro:
      "Instantly verify the authenticity of your supplied products at any time via the VERIFY HUB at the top of our platform.",
    points: [
      {
        label: "Unique Product Code",
        text: "Every product package delivered to you features a secure, encrypted serial number or security code.",
      },
      {
        label: "One-Click Matching",
        text: "Simply enter the code into the VERIFY HUB. The system instantly cross-references the official Korean manufacturer database to activate your digital certificate: SOVEREIGN Verified Authentic.",
      },
    ],
  },
  {
    stepNumber: "02",
    titleKeyword: "INVOICE COCKPIT",
    titleSuffix: "(Transparent Logistics Tracking)",
    intro:
      "From the moment your order is processed until it arrives safely in your warehouse, every step of the supply chain is digitally recorded and transparent.",
    points: [
      {
        label: "Verifiable Provenance",
        text: "Track the exact route of your K-Beauty shipment—from our premium fulfillment center in Cheongdam, Seoul, through Chittagong Port, to your final destination—all in real time via the INVOICE COCKPIT dashboard.",
      },
      {
        label: "Zero Counterfeit Infiltration",
        text: "Our direct-to-buyer shipping architecture eliminates unauthorized middle-tier brokers, entirely neutralizing the risk of product swapping or counterfeit mixing at the port.",
      },
    ],
  },
  {
    stepNumber: "03",
    titleKeyword: "DIGITAL SEAL",
    titleSuffix: "(Exclusive Partner Certificate)",
    intro:
      "Once official customs clearance and authenticity verification are complete, a non-transferable, exclusive digital certificate is issued for your shipment.",
    points: [
      {
        label: "Tamper-Proof Hologram Seal",
        text: "Your final invoice and manifest will be permanently signed and embossed with the cryptographic SOVEREIGN Hologram Seal.",
      },
      {
        label: "Power Your Local Marketing",
        text: 'Use this digital seal as your ultimate competitive advantage in the Bangladeshi market. Officially prove to your sub-distributors and premium retail consumers that "Your supply is 100% genuine and directly authorized by the brand headquarters in Korea."',
      },
    ],
  },
] as const;

/** Keywords highlighted in body text (uppercase style) */
export const SOVEREIGN_VERIFIED_KEYWORDS = [
  "VERIFY HUB",
  "INVOICE COCKPIT",
  "DIGITAL SEAL",
  "SOVEREIGN Verified Authentic",
  "SOVEREIGN Hologram Seal",
] as const;
