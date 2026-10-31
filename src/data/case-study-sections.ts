import type { CaseStudy } from "@/types/content";

export interface CaseStudySection {
  key: keyof CaseStudy;
  index: string;
  label: string;
  short: string;
  pending: string;
}

/**
 * The single source of truth for case-study structure. The body and the
 * contents rail both read from here so they can never drift apart.
 */
export const caseStudySections: CaseStudySection[] = [
  {
    key: "problem",
    index: "01",
    label: "Problem",
    short: "Problem",
    pending: "The problem statement has not been written yet.",
  },
  {
    key: "motivation",
    index: "02",
    label: "Motivation",
    short: "Motivation",
    pending: "Why this was worth building is not documented yet.",
  },
  {
    key: "researchGap",
    index: "03",
    label: "Research gap",
    short: "Research gap",
    pending: "Existing work and the gap this addresses are not documented yet.",
  },
  {
    key: "architecture",
    index: "04",
    label: "Technical architecture",
    short: "Architecture",
    pending: "The system architecture has not been documented yet.",
  },
  {
    key: "methodology",
    index: "05",
    label: "Methodology",
    short: "Methodology",
    pending: "Method and evaluation approach are not documented yet.",
  },
  {
    key: "implementation",
    index: "06",
    label: "Implementation",
    short: "Implementation",
    pending: "Implementation notes are not documented yet.",
  },
  {
    key: "results",
    index: "07",
    label: "Results & evaluation",
    short: "Results",
    pending: "No results have been published. Numbers will appear only when measured.",
  },
  {
    key: "limitations",
    index: "08",
    label: "Limitations",
    short: "Limitations",
    pending: "Limitations are not documented yet.",
  },
  {
    key: "future",
    index: "09",
    label: "Future work",
    short: "Future work",
    pending: "Next steps are not documented yet.",
  },
];

export function caseStudyAnchor(key: keyof CaseStudy): string {
  return `section-${key}`;
}
