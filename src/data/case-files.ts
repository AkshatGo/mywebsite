import { caseBooks, type Dossier } from "./dossiers";
import { commitRecord, screenshotFor, type CommitRecord, type Screenshot } from "./evidence";
import { projects } from "./projects";
import type { Project } from "@/types/content";

/** One case file per project: the typed report plus the evidence filed with it. */
export interface CaseFile {
  project: Project;
  dossier: Dossier;
  commits?: CommitRecord;
  screenshot?: Screenshot;
}

const dossiers = caseBooks["case-files"]?.dossiers ?? [];

export const caseFiles: CaseFile[] = projects.flatMap((project) => {
  const dossier = dossiers.find((item) => item.id === project.slug);
  if (!dossier) return [];
  return [{ project, dossier, commits: commitRecord(project.slug), screenshot: screenshotFor(project.slug) }];
});
