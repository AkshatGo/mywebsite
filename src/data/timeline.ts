import type { TimelineEntry } from "@/types/content";

/**
 * Empty by design. No dates or achievements are invented.
 *
 * Add entries as they are verified, e.g.:
 *
 *   {
 *     id: "btech",
 *     year: "2023 — 2027",
 *     kind: "education",
 *     title: "B.Tech, <institution>",
 *     description: "<verified description>",
 *   }
 *
 * The timeline component renders a composed empty state until then.
 */
export const timeline: TimelineEntry[] = [];

export const timelineKindLabels: Record<TimelineEntry["kind"], string> = {
  education: "Education",
  project: "Project",
  research: "Research",
  milestone: "Milestone",
};
