import Link from "next/link";

import { capabilityGroups } from "@/data/capabilities";
import { projectsUsing } from "@/data/dossiers";
import { catalogueIntro } from "@/data/room";

/**
 * Skills as a card catalogue: a drawer per group, a card per skill, each card
 * naming the case files that prove it. The line for how the skill was first
 * learned stays blank until it is written down.
 */
export function CardCatalogue() {
  return (
    <section id="catalogue" aria-labelledby="catalogue-title" className="scroll-mt-16 bg-bg">
      <div className="container-page py-20 sm:py-24">
        <h2 id="catalogue-title" className="text-[clamp(2rem,4vw,3rem)] font-semibold leading-none text-ink">
          {catalogueIntro.title}
        </h2>
        <p className="mt-3 max-w-[56ch] text-ink2">{catalogueIntro.body}</p>

        <div className="mt-12 space-y-10">
          {capabilityGroups.map((group) => (
            <section key={group.label} aria-labelledby={`drawer-${group.label}`} className="catalogue-drawer">
              <h3 id={`drawer-${group.label}`} className="catalogue-drawer__label font-mono text-[0.9375rem] text-ink">
                {group.label}
              </h3>
              <ul className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
                {group.items.map((skill) => {
                  const proven = projectsUsing(skill);
                  return (
                    <li key={skill} className="catalogue-card">
                      <p className="text-[1.125rem] font-semibold leading-tight text-ink">{skill}</p>
                      <p className="mt-2 text-[0.875rem] leading-snug text-ink2">
                        {proven.length ? "Proven in " : "Not yet tied to a public case file."}
                        {proven.map((project, index) => (
                          <span key={project.slug}>
                            {index > 0 && (index === proven.length - 1 ? " and " : ", ")}
                            <Link className="ink-link" href={`/work/${project.slug}`}>
                              {project.title}
                            </Link>
                          </span>
                        ))}
                      </p>
                      <p className="mt-3 border-t border-dashed border-line pt-2 font-mono text-[0.75rem] text-ink3">
                        First learned: not written down yet
                      </p>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
