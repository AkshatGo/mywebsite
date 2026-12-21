import Link from "next/link";

import { fieldLogIntro } from "@/data/room";
import { timeline } from "@/data/timeline";

/** The field log pinned to the linen board: one ruled index card per entry, newest first. */

const related: Record<string, string> = {
  "incursion-2027": "muster",
  "khacks-4": "pipelineiq",
  "sih-2026": "ibvap",
  pqbench: "pqbench",
};

export function FieldLog() {
  return (
    <section id="field-log" aria-labelledby="field-log-title" className="linen-board scroll-mt-16">
      <div className="container-page py-20 sm:py-24">
        <div className="paper-note relative inline-block max-w-[30rem] rotate-[0.6deg] px-7 py-5">
          <span aria-hidden="true" className="pin" />
          <h2 id="field-log-title" className="text-[clamp(2rem,4vw,3rem)] font-semibold leading-none text-ink">
            {fieldLogIntro.title}
          </h2>
          <p className="mt-2 text-ink2">{fieldLogIntro.body}</p>
        </div>
        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {timeline.map((entry, index) => {
            const slug = related[entry.id];
            const [title] = entry.title.split(" — ");
            return (
              <li key={entry.id} className="index-card relative" style={{ rotate: `${[-1.2, 0.8, -0.4, 1.3, -0.9][index % 5]}deg` }}>
                <span aria-hidden="true" className="pin" />
                <p className="index-card__head font-mono text-[0.875rem] text-ink2">{entry.year}</p>
                <h3 className="mt-3 text-[1.25rem] font-semibold leading-tight text-ink">{title}</h3>
                {entry.description && <p className="mt-2 text-[0.9375rem] leading-[1.6rem] text-ink2">{entry.description}</p>}
                {slug && (
                  <Link className="ink-link mt-3 inline-block text-[0.9375rem]" href={`/work/${slug}`}>
                    See what was built
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
