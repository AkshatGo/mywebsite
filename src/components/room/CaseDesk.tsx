"use client";

import { useCallback, useState } from "react";

import { caseFiles } from "@/data/case-files";
import { deskIntro } from "@/data/room";
import { EvidenceFolder } from "./EvidenceFolder";

/**
 * The desk seen from above: every project as a manila folder, slightly out of
 * line the way folders lie on a real desk. Opening one shows its evidence.
 */

const tilts = [-1.4, 0.9, -0.5, 1.6, 0.4, -1.1, 1.2, -0.7];

const statusStamp = {
  shipped: "Shipped",
  "in-progress": "In progress",
  experiment: "Experiment",
} as const;

export function CaseDesk() {
  const [open, setOpen] = useState<string | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const file = caseFiles.find((item) => item.project.slug === open);

  return (
    <section id="desk" aria-labelledby="desk-title" className="desk-surface relative scroll-mt-16">
      <div className="container-page relative py-20 sm:py-28">
        <div className="paper-note max-w-[34rem] -rotate-[0.6deg] px-7 py-6">
          <h2 id="desk-title" className="text-[clamp(2.2rem,4.5vw,3.4rem)] font-semibold leading-none text-ink">
            {deskIntro.title}
          </h2>
          <p className="mt-3 text-[1.0625rem] leading-relaxed text-ink2">{deskIntro.body}</p>
        </div>

        <ul className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {caseFiles.map(({ project, dossier, commits, screenshot }, index) => (
            <li key={project.slug} style={{ rotate: `${tilts[index % tilts.length] ?? 0}deg` }}>
              <button
                type="button"
                onClick={() => setOpen(project.slug)}
                aria-haspopup="dialog"
                className="case-folder group block w-full text-left"
              >
                <span className="case-folder__tab font-mono text-[0.8125rem]">{dossier.caseNo}</span>
                <span className="case-folder__body flex min-h-[15rem] flex-col">
                  <span className="text-[1.75rem] font-semibold leading-tight text-ink">{project.title}</span>
                  <span className="mt-1 text-[0.9375rem] leading-snug text-ink2">{project.category}</span>
                  <span className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-6">
                    <span className="font-mono text-[0.8125rem] leading-relaxed text-ink2">
                      {project.tests ? `${project.tests} tests` : "Tests not counted"}
                      <br />
                      {commits ? `${commits.total} commits` : "Private repo"}
                      {screenshot ? <><br />Demo photographed</> : null}
                    </span>
                    <span className="stamp stamp--small stamp--ink">{statusStamp[project.status]}</span>
                  </span>
                </span>
                <span className="case-folder__open">Open the file</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {file && <EvidenceFolder file={file} onClose={close} />}
    </section>
  );
}
