import type { ResearchEntry } from "@/types/content";

/**
 * Only real work is listed. No publications are claimed.
 */
export const research: ResearchEntry[] = [
  {
    id: "pqc-benchmarking",
    title: "pqbench — classical vs post-quantum cryptography",
    kind: "benchmark",
    area: "Applied cryptography / security",
    status: "unpublished",
    year: "2026",
    abstract:
      "Times key generation, signing, verification and encapsulation for ECDH/ECDSA P-256, ML-KEM, ML-DSA, Falcon and SLH-DSA on one device, then runs them inside a device-to-gateway pipeline with an AES-256-GCM channel and Merkle-sealed blocks.",
    methodology:
      "Each operation timed separately with warm-up discarded, garbage collection off and a self-test before timing; every table generated from raw logs by script.",
    findings: null,
    limitations:
      "One x86 laptop over loopback: rankings and ratios carry over to IoT hardware, absolute milliseconds do not.",
    citation: null,
    projectSlug: "pqbench",
  },
  {
    id: "muster-eval",
    title: "Measuring approval gates for AI agents",
    kind: "experiment",
    area: "AI safety",
    status: "ongoing",
    year: "2026",
    abstract:
      "Compares approve-every-step review, static per-call rules and Muster's signed work orders on a corpus of attacks the rules were never tuned against.",
    methodology:
      "A seeded, committed attack corpus and a simulated reviewer whose attention fades on a measured curve; reproducible with the muster eval command.",
    findings:
      "Muster stopped 12 of 12 attacks with 6 review cards per 100 normal actions; static rules stopped 2 of 12 and approve-every-step none.",
    limitations: "Simulated reviewer and a fixed corpus, not live users.",
    citation: null,
    projectSlug: "muster",
  },
  {
    id: "aerosphinx",
    title: "AeroSphinx — PM2.5 estimation and forecasting",
    kind: "investigation",
    area: "Machine learning / environment",
    status: "ongoing",
    year: "2026",
    abstract:
      "A team course project estimating and forecasting PM2.5 air pollution; its dataset also drives the Machine Learning Lab experiments.",
    methodology: null,
    findings: null,
    limitations: null,
    citation: null,
  },
];

export const researchKinds: Record<ResearchEntry["kind"], string> = {
  benchmark: "Benchmark",
  experiment: "Experiment",
  paper: "Paper",
  investigation: "Investigation",
};
