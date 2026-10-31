import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { Reveal } from "@/components/ui/Reveal";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Software, AI/ML, research and embedded-systems projects by Akshat Godika, with case studies written as evidence is verified.",
};

export default function WorkPage() {
  return (
    <>
      <PageHeader
        index="W"
        label="Work index"
        title="Four projects, four ways in."
        lede={
          <p>
            Each case study follows the same structure: problem, motivation,
            architecture, method, implementation, results, limitations and what
            comes next. Where a detail is unverified, the page says so.
          </p>
        }
        meta={`${projects.length} projects`}
      />

      <section className="py-[var(--section-y)]">
        <div className="container-page">
          <div className="grid gap-5 lg:grid-cols-12">
            {projects.map((project, index) => (
              <Reveal
                key={project.slug}
                className={index % 2 === 0 ? "lg:col-span-7" : "lg:col-span-5"}
              >
                <ProjectCard project={project} className="h-full" />
              </Reveal>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
            <Link
              href="/"
              className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink2 transition-colors hover:text-ink"
            >
              <ArrowLeft
                aria-hidden="true"
                className="size-3.5 transition-transform group-hover:-translate-x-0.5"
              />
              Back to the workspace
            </Link>
            <p className="mono-label">
              Case studies expand as documentation is verified
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
