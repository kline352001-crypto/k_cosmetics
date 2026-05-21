/**
 * Block 3 fullscreen — Bangladesh Logistics & Shipping
 * Edit this file to update the fullscreen guide.
 */

export const BANGLADESH_LOGISTICS_HEADLINE = "BANGLADESH LOGISTICS & SHIPPING GUIDE";

export type LogisticsDetailPoint = {
  label: string;
  text: string;
};

export type LogisticsDetailCard = {
  title: string;
  points: readonly LogisticsDetailPoint[];
};

export type LogisticsDetailSection = {
  number: 1 | 2 | 3;
  title: string;
  intro: string;
  cards: readonly LogisticsDetailCard[];
};

export const BANGLADESH_LOGISTICS_SECTIONS: readonly LogisticsDetailSection[] = [
  {
    number: 1,
    title: "Overview of Shipping Methods",
    intro:
      "Depending on your order volume and urgency, we offer two optimized logistics channels to Bangladesh.",
    cards: [
      {
        title: "Small Volumes: Air Freight",
        points: [
          {
            label: "Advantage",
            text: "Fast delivery, minimized risk of damage, ideal for high-value cosmetics, samples, and urgent stock replenishment.",
          },
        ],
      },
      {
        title: "Bulk Volumes: Ocean Freight",
        points: [
          {
            label: "Advantage",
            text: "Maximum cost-efficiency for large-scale container loads, lowering the per-unit landing cost.",
          },
        ],
      },
    ],
  },
  {
    number: 2,
    title: "Available Air Freight Services to Bangladesh",
    intro:
      "We provide three distinct types of air logistics to Hazrat Shahjalal International Airport (DAC) in Dhaka, tailored to your clearance and volume preferences.",
    cards: [
      {
        title: "① Express Courier Service (EMS / DHL / FedEx)",
        points: [
          {
            label: "Target",
            text: "Small sample boxes, urgent testers under 100kg.",
          },
          {
            label: "Process",
            text: "Door-to-Door service. The courier handles basic clearance, making it the most seamless option for testing market reactions.",
          },
        ],
      },
      {
        title: "② General Air Cargo (Airport-to-Airport)",
        points: [
          {
            label: "Target",
            text: "Commercial wholesale volumes (100kg to several tons) requiring formal customs clearance.",
          },
          {
            label: "Process",
            text: "Loaded onto commercial airlines or cargo planes from Incheon (ICN) to Dhaka (DAC). The buyer's designated C&F (Clearing & Forwarding) agent must handle formal customs clearance at Dhaka Airport.",
          },
        ],
      },
      {
        title: "③ Air-to-Sea / Sea-to-Air Transshipment",
        points: [
          {
            label: "Target",
            text: "Mid-to-large bulk volumes balancing cost constraints with time deadlines.",
          },
          {
            label: "Process",
            text: "Utilizing strategic hubs (e.g., via Singapore or Dubai) to optimize transit times and circumvent flight space shortages, ensuring a stable supply chain during peak seasons.",
          },
        ],
      },
    ],
  },
  {
    number: 3,
    title: "Key Considerations for Bangladesh Customs",
    intro: "",
    cards: [
      {
        title: "Import License & Permissions",
        points: [
          {
            label: "Requirements",
            text: "Cosmetics imported into Bangladesh require an active Import Registration Certificate (IRC) and may necessitate prior approval from the Directorate General of Drug Administration (DGDA) or BSTI standard testing depending on the product type.",
          },
        ],
      },
    ],
  },
] as const;

export const BANGLADESH_LOGISTICS_KEYWORDS = [
  "Air Freight",
  "Ocean Freight",
  "DAC",
  "ICN",
  "EMS",
  "DHL",
  "FedEx",
  "Door-to-Door",
  "C&F",
  "IRC",
  "DGDA",
  "BSTI",
] as const;
