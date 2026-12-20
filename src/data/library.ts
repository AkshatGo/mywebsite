import { capabilityGroups } from "@/data/capabilities";
import { projects } from "@/data/projects";
import { research } from "@/data/research";
import { timeline } from "@/data/timeline";
import type { DisciplineId } from "@/types/content";

/**
 * The library is a view over the existing content: every book is a real
 * project, hackathon, skill, tool or study. Nothing here is invented.
 */

export interface LibraryBook {
  id: string;
  title: string;
  /** Small second line on the spine and in the shelf panel. */
  note: string | null;
  /** A page to read more, when one exists. */
  href: string | null;
  /** Spine thickness from 0 (thin) to 1 (thick). */
  weight: number;
  color: string;
}

export interface LibraryShelf {
  id: string;
  name: string;
  blurb: string;
  side: "left" | "right";
  /** Where the whole shelf can be read today. */
  href: string;
  hrefLabel: string;
  books: LibraryBook[];
}

/** Leather spine colours, one per field. */
export const spineColors: Record<DisciplineId, string> = {
  ai: "#2f4a3a",
  software: "#24324a",
  embedded: "#5c2e22",
  research: "#6b5a2e",
};

const neutralSpines = ["#4a3b2c", "#3a3f36", "#5b4632", "#2e3a40", "#6a4a3a"];

const maxTests = Math.max(...projects.map((project) => project.tests ?? 0));

const caseFiles: LibraryBook[] = projects.map((project) => ({
  id: project.slug,
  title: project.title,
  note: project.tests ? `${project.tests} tests` : project.category,
  href: `/work/${project.slug}`,
  weight: project.tests ? 0.35 + 0.65 * (project.tests / maxTests) : 0.3,
  color: spineColors[project.disciplines[0] ?? "software"],
}));

const fieldLog: LibraryBook[] = timeline.map((entry, index) => ({
  id: entry.id,
  title: entry.title.split(" — ")[0] ?? entry.title,
  note: entry.year,
  href: entry.id === "pqbench" ? "/work/pqbench" : "/about",
  weight: 0.45,
  color: neutralSpines[index % neutralSpines.length] ?? "#4a3b2c",
}));

const [languages, mlGroup, engineeringGroup] = capabilityGroups;

const selfTaught: LibraryBook[] = [...(mlGroup?.items ?? []), ...(languages?.items ?? [])].map(
  (skill, index) => ({
    id: `skill-${index}`,
    title: skill,
    note: null,
    href: "/about",
    weight: 0.3 + ((index * 37) % 5) * 0.06,
    color: index < (mlGroup?.items.length ?? 0) ? spineColors.ai : spineColors.software,
  }),
);

const reference: LibraryBook[] = (engineeringGroup?.items ?? []).map((tool, index) => ({
  id: `tool-${index}`,
  title: tool,
  note: null,
  href: "/about",
  weight: 0.32 + ((index * 23) % 4) * 0.07,
  color: neutralSpines[(index + 2) % neutralSpines.length] ?? "#3a3f36",
}));

const researchWing: LibraryBook[] = research.map((entry) => ({
  id: entry.id,
  title: entry.title.split(" — ")[0] ?? entry.title,
  note: entry.year,
  href: entry.projectSlug ? `/work/${entry.projectSlug}` : "/research",
  weight: 0.55,
  color: spineColors.research,
}));

export const shelves: LibraryShelf[] = [
  {
    id: "case-files",
    name: "Case Files",
    blurb: "Eight projects, each documented like an investigation: what was built, how it was tested, what is still unresolved.",
    side: "left",
    href: "/work",
    hrefLabel: "Read all case files",
    books: caseFiles,
  },
  {
    id: "field-log",
    name: "Field Log",
    blurb: "Hackathons and milestones, in the order they happened.",
    side: "right",
    href: "/about",
    hrefLabel: "Open the field log",
    books: fieldLog,
  },
  {
    id: "self-taught",
    name: "Self-Taught Archive",
    blurb: "Skills learned by building, each tied to the project that proved it.",
    side: "left",
    href: "/about",
    hrefLabel: "See how each was learned",
    books: selfTaught,
  },
  {
    id: "reference",
    name: "Reference Section",
    blurb: "The engineering stack behind the projects: frameworks, databases, infrastructure.",
    side: "right",
    href: "/about",
    hrefLabel: "Browse the stack",
    books: reference,
  },
  {
    id: "research",
    name: "Research Wing",
    blurb: "Benchmarks and evaluations, with their methods and limits written down.",
    side: "left",
    href: "/research",
    hrefLabel: "Read the research",
    books: researchWing,
  },
];

/**
 * Scroll choreography, as fractions of the library track: the entrance, the
 * aisle of shelves, the exhibition hall, then the librarian's desk.
 */
export const ENTRANCE_END = 0.06;
export const AISLE_END = 0.66;
export const HALL_END = 0.9;

/** Where along the track each shelf is closest. */
export function shelfStop(index: number): number {
  const span = (AISLE_END - ENTRANCE_END) / shelves.length;
  return ENTRANCE_END + span * (index + 0.5);
}

/** Where along the track each pedestal in the hall is closest. */
export function exhibitStop(index: number, count: number): number {
  const span = (HALL_END - AISLE_END) / count;
  return AISLE_END + span * (index + 0.5);
}
