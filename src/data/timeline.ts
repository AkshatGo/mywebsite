import type { TimelineEntry } from "@/types/content";

/**
 * Newest first. Dates come from the owner and from each repository's history.
 */
export const timeline: TimelineEntry[] = [
  {
    id: "incursion-2027",
    year: "Dec 2026",
    kind: "milestone",
    title: "INCURSION 2027 hackathon — Muster",
    description:
      "Entered Muster, an oversight layer for AI agents, in the Rogue Protocol track (GDG DIT). Now being built as a product.",
  },
  {
    id: "khacks-4",
    year: "Nov 2026",
    kind: "milestone",
    title: "KHacks 4.0 — PipelineIQ",
    description:
      "Submitted PipelineIQ, AI-powered CI/CD failure intelligence and auto-remediation.",
  },
  {
    id: "pqbench",
    year: "Oct 2026",
    kind: "research",
    title: "pqbench — classical vs post-quantum cryptography",
    description:
      "A reproducible benchmark of ML-KEM, ML-DSA, Falcon and SLH-DSA against ECDH/ECDSA on one device.",
  },
  {
    id: "sih-2026",
    year: "Sep 2026",
    kind: "milestone",
    title: "Smart India Hackathon 2026 — IBVAP",
    description:
      "Edge-only video analytics for border CCTV, problem statement SIH26187.",
  },
  {
    id: "btech",
    year: "2024",
    kind: "education",
    title: "B.Tech CSE, NIIT University",
    description: "Started the Computer Science & Engineering programme.",
  },
];

export const timelineKindLabels: Record<TimelineEntry["kind"], string> = {
  education: "Education",
  project: "Project",
  research: "Research",
  milestone: "Hackathon",
};
