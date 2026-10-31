import type { CapabilityGroup } from "@/types/content";

/**
 * Domains and approach are taken from the brief's positioning.
 * Specific tooling is intentionally withheld until it is verified.
 */
export const capabilityGroups: CapabilityGroup[] = [
  {
    label: "Disciplines",
    items: [
      "Software engineering",
      "AI & machine learning",
      "Research & experimentation",
      "IoT & embedded systems",
    ],
  },
  {
    label: "Approach",
    items: [
      "Problem framing",
      "Prototyping",
      "Evaluation",
      "Creative technology",
    ],
  },
  {
    label: "Tooling",
    items: [],
  },
];

export const interests = [
  "Intelligent systems",
  "Applied research",
  "Human–computer interaction",
  "Physical computing",
];
