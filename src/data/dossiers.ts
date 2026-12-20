import { capabilityGroups } from "@/data/capabilities";
import { projects } from "@/data/projects";
import { research } from "@/data/research";
import { timeline } from "@/data/timeline";
import type { Project } from "@/types/content";

/**
 * Case files: every book in the library opens to dossier pages built from the
 * same verified content as the rest of the site. A fact with no source shows
 * as a marked blank, never as invented text.
 */

export interface DossierField {
  label: string;
  value: string;
}

export interface DossierSection {
  heading: string;
  body: string;
  /** Rubber stamp shown beside the section, e.g. UNRESOLVED. */
  stamp?: string;
}

export interface DossierExhibit {
  label: string;
  href: string;
}

export interface Dossier {
  id: string;
  caseNo: string;
  title: string;
  subtitle: string;
  fields: DossierField[];
  /** Read on the first page of the spread. */
  opening: DossierSection[];
  /** Read on the second page. */
  findings: DossierSection[];
  exhibits: DossierExhibit[];
  /** Facts the owner has not supplied yet, shown as marked blanks. */
  pending: string[];
}

export interface CaseBook {
  shelfId: string;
  title: string;
  prefix: string;
  foreword: string;
  dossiers: Dossier[];
}

const statusLabel: Record<Project["status"], string> = {
  shipped: "Shipped",
  "in-progress": "In progress",
  experiment: "Experiment",
};

function clean(text: string): string {
  return text.replace(/`/g, "");
}

function projectDossier(project: Project, index: number): Dossier {
  const study = project.caseStudy;
  const exhibits: DossierExhibit[] = [];
  if (project.links.github) exhibits.push({ label: "Source code", href: project.links.github });
  if (project.links.demo) exhibits.push({ label: "Live demo", href: project.links.demo });
  exhibits.push({ label: "Full case study", href: `/work/${project.slug}` });

  const opening: DossierSection[] = [{ heading: "Summary", body: project.summary }];
  if (study.problem) opening.push({ heading: "The problem", body: study.problem });
  if (study.motivation) opening.push({ heading: "Context", body: study.motivation });

  const findings: DossierSection[] = [];
  const method = study.methodology ?? study.architecture;
  if (method) findings.push({ heading: "Method", body: clean(method) });
  if (study.results ?? study.implementation) {
    findings.push({ heading: "Findings", body: clean(study.results ?? study.implementation ?? "") });
  }
  if (study.limitations) {
    findings.push({ heading: "Still open", body: study.limitations, stamp: "Unresolved" });
  }

  return {
    id: project.slug,
    caseNo: `CF-${String(index + 1).padStart(3, "0")}`,
    title: project.title,
    subtitle: project.category,
    fields: [
      { label: "Filed", value: project.year ?? "Undated" },
      { label: "Status", value: statusLabel[project.status] },
      { label: "Tests on record", value: project.tests ? String(project.tests) : "Not counted" },
      { label: "Stack", value: project.tech.slice(0, 5).join(", ") },
    ],
    opening,
    findings,
    exhibits,
    pending: [],
  };
}

const relatedProject: Record<string, string> = {
  "incursion-2027": "muster",
  "khacks-4": "pipelineiq",
  "sih-2026": "ibvap",
  pqbench: "pqbench",
};

const kindLabel = { education: "Education", project: "Project", research: "Research", milestone: "Hackathon" } as const;

function fieldDossier(entry: (typeof timeline)[number], index: number): Dossier {
  const slug = relatedProject[entry.id];
  const project = slug ? projects.find((item) => item.slug === slug) : undefined;
  return {
    id: entry.id,
    caseNo: `FL-${String(index + 1).padStart(3, "0")}`,
    title: entry.title.split(" — ")[0] ?? entry.title,
    subtitle: kindLabel[entry.kind],
    fields: [
      { label: "Date", value: entry.year ?? "Undated" },
      { label: "Type", value: kindLabel[entry.kind] },
      ...(project ? [{ label: "Built", value: project.title }] : []),
    ],
    opening: entry.description ? [{ heading: "Entry", body: entry.description }] : [],
    findings: project
      ? [
          { heading: "What came out of it", body: project.summary },
          ...(project.tests ? [{ heading: "Evidence", body: `${project.tests} automated tests in the repository.` }] : []),
        ]
      : [],
    exhibits: project ? [{ label: `${project.title} case file`, href: `/work/${project.slug}` }] : [],
    pending: [],
  };
}

/** Projects whose stack names this skill or tool. */
export function projectsUsing(name: string): Project[] {
  const terms = name
    .split(/\s*(?:&|\/)\s*/)
    .map((term) => term.trim().toLowerCase())
    .filter((term) => term.length >= 2);
  return projects.filter((project) =>
    project.tech.some((tech) => {
      const lower = tech.toLowerCase();
      return terms.some((term) => lower === term || lower.includes(term) || (term.length > 4 && term.includes(lower)));
    }),
  );
}

function skillDossier(name: string, index: number, prefix: string, kind: string): Dossier {
  const used = projectsUsing(name);
  return {
    id: `${prefix}-${index}`,
    caseNo: `${prefix}-${String(index + 1).padStart(3, "0")}`,
    title: name,
    subtitle: kind,
    fields: [
      { label: "Used in", value: used.length ? `${used.length} project${used.length > 1 ? "s" : ""}` : "No public project yet" },
    ],
    opening: [
      {
        heading: "Proven in",
        body: used.length
          ? used.map((project) => project.title).join(", ")
          : "Not yet tied to a public project in this library.",
      },
    ],
    findings: used.slice(0, 3).map((project) => ({ heading: project.title, body: project.summary })),
    exhibits: used.map((project) => ({ label: project.title, href: `/work/${project.slug}` })),
    pending: kind === "Skill" ? ["First contact: where and how this was first learned"] : [],
  };
}

function researchDossier(entry: (typeof research)[number], index: number): Dossier {
  const findings: DossierSection[] = [];
  if (entry.methodology) findings.push({ heading: "Method", body: clean(entry.methodology) });
  if (entry.findings) findings.push({ heading: "Findings", body: entry.findings });
  if (entry.limitations) findings.push({ heading: "Limits", body: entry.limitations, stamp: "Unresolved" });
  return {
    id: entry.id,
    caseNo: `RW-${String(index + 1).padStart(3, "0")}`,
    title: entry.title.split(" — ")[0] ?? entry.title,
    subtitle: entry.area,
    fields: [
      { label: "Year", value: entry.year ?? "Undated" },
      { label: "Status", value: entry.status === "ongoing" ? "Ongoing" : "Unpublished" },
    ],
    opening: [{ heading: "Abstract", body: entry.abstract ?? "" }],
    findings,
    exhibits: entry.projectSlug ? [{ label: "Related case file", href: `/work/${entry.projectSlug}` }] : [],
    pending: [],
  };
}

const [languages, mlGroup, engineeringGroup] = capabilityGroups;

export const caseBooks: Record<string, CaseBook> = {
  "case-files": {
    shelfId: "case-files",
    title: "Case Files",
    prefix: "CF",
    foreword:
      "Each project is filed as an investigation: the problem, the method, what the evidence shows, and what is still unresolved. Test counts are taken from the repositories.",
    dossiers: projects.map(projectDossier),
  },
  "field-log": {
    shelfId: "field-log",
    title: "Field Log",
    prefix: "FL",
    foreword: "Hackathons and milestones, newest first, each linked to what was built there.",
    dossiers: timeline.map(fieldDossier),
  },
  "self-taught": {
    shelfId: "self-taught",
    title: "Self-Taught Archive",
    prefix: "ST",
    foreword:
      "Skills learned by building. Each record names the projects that prove it. Where the first-contact story has not been written down yet, the page says so.",
    dossiers: [...(mlGroup?.items ?? []), ...(languages?.items ?? [])].map((skill, index) =>
      skillDossier(skill, index, "ST", "Skill"),
    ),
  },
  reference: {
    shelfId: "reference",
    title: "Reference Section",
    prefix: "RS",
    foreword: "The engineering stack, each tool cross-referenced to the projects that use it.",
    dossiers: (engineeringGroup?.items ?? []).map((tool, index) => skillDossier(tool, index, "RS", "Tool")),
  },
  research: {
    shelfId: "research",
    title: "Research Wing",
    prefix: "RW",
    foreword: "Benchmarks and evaluations. Methods first, then findings, then the limits.",
    dossiers: research.map(researchDossier),
  },
};
