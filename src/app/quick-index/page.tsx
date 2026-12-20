import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { education } from "@/data/about";
import { capabilityGroups } from "@/data/capabilities";
import { projects } from "@/data/projects";
import { research } from "@/data/research";
import { timeline } from "@/data/timeline";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Quick index",
  description: "Every project, hackathon, skill and study on one page.",
};

/** The fast path: the whole library on one plain, scannable page. */
export default function QuickIndexPage() {
  return (
    <div className="container-page pb-24 pt-32 sm:pt-40">
      <h1 className="text-[clamp(2.6rem,6vw,4.5rem)] text-ink">{site.name}</h1>
      <p className="mt-4 max-w-[60ch] text-ink2">
        Third-year B.Tech CSE student at {education.institution}. I build AI systems end to end.
        Looking for a data science, ML or backend engineering internship from January 2027.
      </p>
      <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <Link href="/contact" className="underline decoration-[#c9a45c] decoration-2 underline-offset-[6px] hover:text-[#c9a45c]">
          Contact
        </Link>
        <a href={site.links.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline decoration-[#c9a45c] decoration-2 underline-offset-[6px] hover:text-[#c9a45c]">
          GitHub <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
        <Link href="/" className="underline decoration-[#c9a45c] decoration-2 underline-offset-[6px] hover:text-[#c9a45c]">
          Walk the library instead
        </Link>
      </p>

      <section aria-labelledby="index-projects" className="mt-20">
        <h2 id="index-projects" className="text-[clamp(1.8rem,3vw,2.4rem)]">Case files</h2>
        <ul className="mt-6 divide-y divide-[color:var(--line)] border-y border-[color:var(--line)]">
          {projects.map((project) => (
            <li key={project.slug} className="grid gap-1 py-5 sm:grid-cols-[14rem_1fr_auto] sm:gap-6">
              <Link href={`/work/${project.slug}`} className="text-lg text-ink hover:text-[#c9a45c]">
                {project.title}
              </Link>
              <p className="max-w-[62ch] text-[0.9375rem] text-ink2">{project.summary}</p>
              <p className="text-[0.8125rem] tabular-nums text-ink3 sm:text-right">
                {project.tests ? `${project.tests} tests` : project.year}
                {project.links.demo ? (
                  <>
                    {" · "}
                    <a href={project.links.demo} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-[#c9a45c]">
                      live
                    </a>
                  </>
                ) : null}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-20 grid gap-16 lg:grid-cols-2">
        <section aria-labelledby="index-field">
          <h2 id="index-field" className="text-[clamp(1.8rem,3vw,2.4rem)]">Field log</h2>
          <ul className="mt-6 divide-y divide-[color:var(--line)] border-y border-[color:var(--line)]">
            {timeline.map((entry) => (
              <li key={entry.id} className="py-4">
                <p className="text-ink">{entry.title}</p>
                <p className="mt-1 text-[0.8125rem] tabular-nums text-ink3">{entry.year}</p>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="index-research">
          <h2 id="index-research" className="text-[clamp(1.8rem,3vw,2.4rem)]">Research</h2>
          <ul className="mt-6 divide-y divide-[color:var(--line)] border-y border-[color:var(--line)]">
            {research.map((entry) => (
              <li key={entry.id} className="py-4">
                <p className="text-ink">{entry.title}</p>
                <p className="mt-1 max-w-[62ch] text-[0.9375rem] text-ink2">{entry.findings ?? entry.abstract}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section aria-labelledby="index-skills" className="mt-20">
        <h2 id="index-skills" className="text-[clamp(1.8rem,3vw,2.4rem)]">Skills and stack</h2>
        <dl className="mt-6 grid gap-8 sm:grid-cols-3">
          {capabilityGroups.map((group) => (
            <div key={group.label}>
              <dt className="text-ink">{group.label}</dt>
              <dd className="mt-2 text-[0.9375rem] text-ink2">{group.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
