import type { ResearchEntry } from "@/types/content";

/**
 * Only real, in-progress work is listed. No publications are claimed.
 * `citation` stays null until a paper actually exists.
 */
export const research: ResearchEntry[] = [
  {
    id: "pqc-benchmarking",
    title: "Post-Quantum Cryptography Benchmark",
    kind: "benchmark",
    area: "Applied cryptography / security",
    status: "ongoing",
    year: null,
    abstract:
      "A benchmarking study comparing post-quantum key-encapsulation and signature schemes on realistic workloads.",
    methodology: null,
    findings: null,
    limitations: null,
    citation: null,
    projectSlug: "pqc-benchmark",
  },
  {
    id: "ml-experiment-log",
    title: "Machine Learning Experiment Log",
    kind: "experiment",
    area: "Machine learning",
    status: "ongoing",
    year: null,
    abstract:
      "An ongoing record of training experiments, ablations and negative results kept to make future decisions cheaper.",
    methodology: null,
    findings: null,
    limitations: null,
    citation: null,
    projectSlug: "ml-experiments",
  },
];

export const researchKinds: Record<ResearchEntry["kind"], string> = {
  benchmark: "Benchmark",
  experiment: "Experiment",
  paper: "Paper",
  investigation: "Investigation",
};
