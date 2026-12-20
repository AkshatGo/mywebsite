"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

import type { CaseFile } from "@/data/case-files";
import { CommitLedger } from "./CommitLedger";

/**
 * An open case file. The manila cover swings open onto a two-page spread:
 * the typed report on the left, the exhibits on the right (a photograph of
 * the live demo, the test record, the commit record, and anything still
 * unresolved under a red stamp).
 */

function Exhibit({ letter, title, children }: { letter: string; title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line pt-4">
      <h4 className="flex items-baseline gap-3 text-[1.125rem] font-semibold text-ink">
        <span className="font-mono text-[0.875rem] font-normal text-ink3">Exhibit {letter}</span>
        {title}
      </h4>
      <div className="mt-2">{children}</div>
    </section>
  );
}

export function EvidenceFolder({ file, onClose }: { file: CaseFile; onClose: () => void }) {
  const { project, dossier, commits, screenshot } = file;
  const closeButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeButton.current?.focus({ preventScroll: true });
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab" && dialog.current) {
        const focusable = dialog.current.querySelectorAll<HTMLElement>("a[href], button");
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      html.style.overflow = overflow;
      previous?.focus({ preventScroll: true });
    };
  }, [onClose]);

  const report = [...dossier.opening, ...dossier.findings.filter((section) => !section.stamp)];
  const unresolved = dossier.findings.find((section) => section.stamp);
  const letters = ["A", "B", "C", "D"];
  let exhibitIndex = 0;
  const nextLetter = () => letters[exhibitIndex++] ?? "";

  return createPortal(
    <div className="fixed inset-0 z-[80] overflow-y-auto" role="presentation">
      <button
        type="button"
        aria-label="Close the case file"
        tabIndex={-1}
        className="fixed inset-0 h-full w-full cursor-default bg-[rgba(46,54,72,0.38)] backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-title"
        className="folder-spread relative mx-auto mb-10 mt-16 w-[min(1120px,calc(100%-1.5rem))] sm:mt-24"
      >
        {/* the folder: manila back board with a tab */}
        <div className="relative rounded-[6px] bg-manila p-3 shadow-[0_30px_80px_rgba(30,40,60,0.28),0_2px_0_rgba(0,0,0,0.04)] sm:p-5">
          <div className="absolute -top-7 left-8 rounded-t-[6px] bg-manila px-5 pb-2 pt-1.5 font-mono text-[0.875rem] text-ink">
            {dossier.caseNo}
          </div>
          <button
            ref={closeButton}
            type="button"
            onClick={onClose}
            className="absolute -top-8 right-2 rounded-[3px] bg-paper px-3 py-1 text-[0.9375rem] text-ink shadow-sm hover:bg-white"
          >
            Close file
          </button>

          <div className="grid gap-3 md:grid-cols-2 md:gap-0">
            {/* left: the typed report */}
            <article className="paper-sheet relative rounded-[3px] px-6 pb-8 pt-7 sm:px-9 md:rounded-r-none">
              <p className="font-mono text-[0.875rem] text-ink3">Case file {dossier.caseNo}</p>
              <h3 id="case-title" className="mt-2 text-[clamp(2.1rem,4vw,3rem)] font-semibold leading-none text-ink">
                {project.title}
              </h3>
              <p className="mt-2 text-ink2">{project.category}</p>
              <dl className="mt-5 grid grid-cols-[7.5rem_1fr] gap-x-4 gap-y-1 border-y border-line py-3 font-mono text-[0.875rem]">
                {dossier.fields.map((field) => (
                  <div key={field.label} className="contents">
                    <dt className="text-ink3">{field.label}</dt>
                    <dd className="text-ink">{field.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5 space-y-5">
                {report.map((section) => (
                  <section key={section.heading}>
                    <h4 className="text-[1.0625rem] font-semibold text-ink">{section.heading}</h4>
                    <p className="mt-1 max-w-[62ch] text-[1rem] leading-relaxed text-ink2">{section.body}</p>
                  </section>
                ))}
              </div>
              <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2">
                {project.links.github && (
                  <li>
                    <a className="ink-link" href={project.links.github} target="_blank" rel="noreferrer noopener">
                      Read the source
                    </a>
                  </li>
                )}
                {project.links.demo && (
                  <li>
                    <a className="ink-link" href={project.links.demo} target="_blank" rel="noreferrer noopener">
                      Try the live demo
                    </a>
                  </li>
                )}
                <li>
                  <Link className="ink-link" href={`/work/${project.slug}`}>
                    Read the full write-up
                  </Link>
                </li>
              </ul>
            </article>

            {/* right: the exhibits */}
            <aside className="paper-sheet relative space-y-6 rounded-[3px] px-6 pb-8 pt-7 sm:px-9 md:rounded-l-none md:border-l md:border-line">
              <p className="font-mono text-[0.875rem] text-ink3">Evidence filed</p>

              {screenshot && (
                <Exhibit letter={nextLetter()} title="The live demo">
                  <figure className="relative">
                    <span aria-hidden="true" className="paper-clip" />
                    {/* eslint-disable-next-line @next/next/no-img-element -- a fixed screenshot, already sized */}
                    <img
                      src={screenshot.src}
                      alt={screenshot.alt}
                      width={960}
                      height={600}
                      loading="lazy"
                      className="block w-full -rotate-[0.6deg] border-[6px] border-white shadow-[0_6px_18px_rgba(30,40,60,0.18)]"
                    />
                    <figcaption className="mt-2 font-mono text-[0.75rem] text-ink3">
                      Photographed {screenshot.capturedOn} at{" "}
                      <a className="underline underline-offset-2" href={screenshot.url} target="_blank" rel="noreferrer noopener">
                        {screenshot.url.replace("https://", "")}
                      </a>
                    </figcaption>
                  </figure>
                </Exhibit>
              )}

              <Exhibit letter={nextLetter()} title="Test record">
                {project.tests ? (
                  <p className="text-ink2">
                    <span className="mr-2 font-mono text-[2rem] leading-none text-ink">{project.tests}</span>
                    automated tests in the repository.
                  </p>
                ) : (
                  <p className="text-ink3">No test count on file for this case.</p>
                )}
              </Exhibit>

              <Exhibit letter={nextLetter()} title="Commit record">
                {commits ? (
                  <CommitLedger record={commits} />
                ) : (
                  <p className="text-ink3">The repository isn&apos;t public yet, so no commit record is filed.</p>
                )}
              </Exhibit>

              <section className="relative border-t border-line pt-4">
                {unresolved && (
                  <span aria-hidden="true" className="stamp absolute right-0 top-3">
                    Unresolved
                  </span>
                )}
                <h4 className="text-[1.125rem] font-semibold text-ink">Still unresolved</h4>
                <p className="mt-2 max-w-[48ch] pr-4 text-ink2">
                  {unresolved ? unresolved.body : "Nothing has been written up as unresolved for this case yet."}
                </p>
              </section>
            </aside>
          </div>
        </div>
        {/* the front cover, which swings open when the file is opened */}
        <div aria-hidden="true" className="folder-cover" />
      </div>
    </div>,
    document.body,
  );
}
