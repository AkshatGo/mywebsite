import snapshot from "./evidence.json";

/**
 * Evidence filed with each case: commit history taken from the public
 * repositories (scripts/evidence-snapshot.py) and screenshots of live demos
 * captured on the date shown. Projects with no public repo or no running demo
 * simply have fewer exhibits; nothing here is estimated.
 */

export interface CommitLine {
  sha: string;
  date: string;
  subject: string;
}

export interface CommitRecord {
  repo: string;
  branch: string;
  total: number;
  first: string;
  last: string;
  activeDays: number;
  byDay: Record<string, number>;
  recent: CommitLine[];
}

export interface Screenshot {
  src: string;
  alt: string;
  capturedOn: string;
  url: string;
}

export const evidenceCapturedAt: string = snapshot.capturedAt;

const commits = snapshot.repos as Record<string, CommitRecord>;

export function commitRecord(slug: string): CommitRecord | undefined {
  return commits[slug];
}

const screenshots: Record<string, Screenshot> = {
  labellens: {
    src: "/evidence/labellens.webp",
    alt: "LabelLens home screen: 'Good food starts with a closer look', with a Scan a label button.",
    capturedOn: "2026-12-20",
    url: "https://labelens-lbzo.onrender.com",
  },
  "highlight-extractor": {
    src: "/evidence/highlight-extractor.webp",
    alt: "Highlight Extractor upload screen with audio drop zone, highlight count and keyword preset.",
    capturedOn: "2026-12-20",
    url: "https://highlight-extractor-thtb.onrender.com",
  },
  racksense: {
    src: "/evidence/racksense.webp",
    alt: "RackSense demo dashboard: total shelf load chart and live readings for racks R-01 to R-03.",
    capturedOn: "2026-12-20",
    url: "https://racksense.onrender.com",
  },
};

export function screenshotFor(slug: string): Screenshot | undefined {
  return screenshots[slug];
}
