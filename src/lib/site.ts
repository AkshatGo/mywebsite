export const site = {
  name: "Akshat Godika",
  wordmark: "AKSHAT GODIKA",
  studio: "Digital Workspace",
  tagline: "Building ideas into working systems.",
  positioning:
    "Software engineer · AI/ML explorer · Researcher · Experimenter",
  description:
    "Third-year CS student building AI systems end to end: agent safety, CI/CD intelligence, speech and vision ML, and edge AI. Open to data science, ML and backend internships.",
  disciplineLine: "Form / Logic / Experimentation",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /** Verified links only. */
  links: {
    github: "https://github.com/AkshatGo",
    email: null as string | null,
    linkedin: null as string | null,
  },
  nav: [
    { href: "/", label: "Library" },
    { href: "/work", label: "Work" },
    { href: "/research", label: "Research" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ],
  /**
   * Master switch for the placeholder content system. When the real
   * case studies land, flip individual `contentStatus` fields in src/data.
   */
  contentStatusLabel: "Documentation pending",
} as const;

export type Site = typeof site;
