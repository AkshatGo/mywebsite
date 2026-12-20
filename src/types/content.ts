/**
 * Content model.
 *
 * `null` means "not verified yet" — the UI renders a labelled placeholder.
 * Never replace a null with an invented value.
 */

export type ContentStatus = "verified" | "placeholder";

export type DisciplineId = "software" | "ai" | "research" | "embedded";

export interface CaseStudy {
  problem: string | null;
  motivation: string | null;
  researchGap: string | null;
  architecture: string | null;
  methodology: string | null;
  implementation: string | null;
  results: string | null;
  limitations: string | null;
  future: string | null;
}

export type ProjectStatus = "shipped" | "in-progress" | "experiment";

export interface Project {
  slug: string;
  index: string;
  title: string;
  category: string;
  disciplines: DisciplineId[];
  summary: string;
  year: string | null;
  status: ProjectStatus;
  tech: string[];
  links: {
    github?: string;
    demo?: string;
  };
  contentStatus: ContentStatus;
  featured: boolean;
  /** Automated tests in the repository, when counted. */
  tests?: number;
  caseStudy: CaseStudy;
}

export interface Laboratory {
  id: DisciplineId;
  index: string;
  name: string;
  short: string;
  description: string;
  focus: string[];
}

export type ResearchKind = "benchmark" | "experiment" | "paper" | "investigation";

export interface ResearchEntry {
  id: string;
  title: string;
  kind: ResearchKind;
  area: string;
  status: "ongoing" | "complete" | "unpublished";
  year: string | null;
  abstract: string | null;
  methodology: string | null;
  findings: string | null;
  limitations: string | null;
  citation: string | null;
  projectSlug?: string;
}

export type TimelineKind = "education" | "project" | "research" | "milestone";

export interface TimelineEntry {
  id: string;
  year: string | null;
  kind: TimelineKind;
  title: string;
  description: string | null;
}

export interface CapabilityGroup {
  label: string;
  items: string[];
}
