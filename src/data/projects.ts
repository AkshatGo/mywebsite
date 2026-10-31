import type { Project } from "@/types/content";

/**
 * Project identity (titles, categories) is verified from the brief.
 * Case-study detail is deliberately null until the owner supplies it.
 * Every null renders as a labelled placeholder — never as invented prose.
 */
export const projects: Project[] = [
  {
    slug: "emotiai",
    index: "01",
    title: "EmotiAI",
    category: "AI / Human–Computer Interaction",
    disciplines: ["ai", "software"],
    summary:
      "Artificial intelligence and human–computer interaction — an interface between emotional context and machine response.",
    year: null,
    status: "in-progress",
    tech: [],
    links: {},
    contentStatus: "placeholder",
    featured: true,
    caseStudy: {
      problem: null,
      motivation: null,
      researchGap: null,
      architecture: null,
      methodology: null,
      implementation: null,
      results: null,
      limitations: null,
      future: null,
    },
  },
  {
    slug: "solar-tracking",
    index: "02",
    title: "Intelligent Solar Tracking & Self-Cleaning System",
    category: "IoT / Embedded Systems",
    disciplines: ["embedded", "software"],
    summary:
      "Embedded systems, energy and automation — a physical prototype that tracks, cleans and reports on itself.",
    year: null,
    status: "in-progress",
    tech: [],
    links: {},
    contentStatus: "placeholder",
    featured: true,
    caseStudy: {
      problem: null,
      motivation: null,
      researchGap: null,
      architecture: null,
      methodology: null,
      implementation: null,
      results: null,
      limitations: null,
      future: null,
    },
  },
  {
    slug: "pqc-benchmark",
    index: "03",
    title: "Post-Quantum Cryptography Benchmark",
    category: "Research / Cybersecurity",
    disciplines: ["research", "software"],
    summary:
      "Post-quantum cryptography measured rather than assumed — a benchmarking study of modern key-exchange and signature schemes.",
    year: null,
    status: "experiment",
    tech: [],
    links: {},
    contentStatus: "placeholder",
    featured: true,
    caseStudy: {
      problem: null,
      motivation: null,
      researchGap: null,
      architecture: null,
      methodology: null,
      implementation: null,
      results: null,
      limitations: null,
      future: null,
    },
  },
  {
    slug: "ml-experiments",
    index: "04",
    title: "Machine Learning Experiments",
    category: "AI / Data Science",
    disciplines: ["ai", "research"],
    summary:
      "A running collection of machine learning experiments — training runs, ablations and the things they taught.",
    year: null,
    status: "experiment",
    tech: [],
    links: {},
    contentStatus: "placeholder",
    featured: true,
    caseStudy: {
      problem: null,
      motivation: null,
      researchGap: null,
      architecture: null,
      methodology: null,
      implementation: null,
      results: null,
      limitations: null,
      future: null,
    },
  },
];

export const featuredProjects: Project[] = projects.filter((p) => p.featured);

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getProjectsByDiscipline(discipline: string): Project[] {
  return projects.filter((project) =>
    project.disciplines.includes(discipline as Project["disciplines"][number]),
  );
}
