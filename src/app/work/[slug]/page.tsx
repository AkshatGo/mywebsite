import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, GitBranch } from "lucide-react";

import { CaseFileButton } from "@/components/book/CaseFileButton";
import { CaseStudyBody } from "@/components/projects/CaseStudyBody";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TechTag } from "@/components/ui/TechTag";
import {
  caseStudyAnchor,
  caseStudySections,
} from "@/data/case-study-sections";
import { laboratories } from "@/data/laboratories";
import { getProject, projects } from "@/data/projects";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) return { title: "Project not found" };

  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: `${project.title} — Akshat Godika`,
      description: project.summary,
    },
  };
}

const disciplineNames = new Map(
  laboratories.map((laboratory) => [laboratory.id, laboratory.name]),
);

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) notFound();

  const position = projects.findIndex((item) => item.slug === project.slug);
  const previous =
    projects[(position - 1 + projects.length) % projects.length] ?? project;
  const next = projects[(position + 1) % projects.length] ?? project;

  // A verified study shows only the sections that are documented; a
  // placeholder study keeps the full outline so the gaps stay visible.
  const sections =
    project.contentStatus === "verified"
      ? caseStudySections
          .filter((section) => project.caseStudy[section.key])
          .map((section, position) => ({
            ...section,
            index: String(position + 1).padStart(2, "0"),
          }))
      : caseStudySections;

  return (
    <article>
      <header className="border-b border-line pb-[clamp(2.5rem,5vw,4rem)] pt-28 sm:pt-32">
        <div className="container-page">
          <Link
            href="/work"
            className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink3 transition-colors hover:text-ink"
          >
            <ArrowLeft
              aria-hidden="true"
              className="size-3.5 transition-transform group-hover:-translate-x-0.5"
            />
            Work index
          </Link>

          <div className="mt-8 flex items-baseline justify-between gap-6">
            <p className="mono-label">Project {project.index}</p>
            <p className="mono-label hidden text-right sm:block">
              {project.category}
            </p>
          </div>

          <h1 className="display mt-4 max-w-[22ch] text-balance text-[clamp(2.2rem,5.5vw,4.25rem)] text-ink">
            {project.title}
          </h1>

          <p className="prose-body mt-5 text-ink2">{project.summary}</p>

          <div className="mt-7">
            <CaseFileButton slug={project.slug} />
          </div>

          <dl className="mt-10 grid gap-px border-t border-line bg-line sm:grid-cols-4">
            <MetaCell label="Status">
              <StatusBadge tone="active">
                {project.status === "in-progress"
                  ? "In progress"
                  : project.status === "shipped"
                    ? "Shipped"
                    : "Experiment"}
              </StatusBadge>
            </MetaCell>

            <MetaCell label="Year">
              <span className="mono-value">
                {project.year ?? "Not documented"}
              </span>
            </MetaCell>

            <MetaCell label="Disciplines">
              <span className="flex flex-wrap gap-1.5">
                {project.disciplines.map((discipline) => (
                  <TechTag key={discipline}>
                    {disciplineNames.get(discipline)}
                  </TechTag>
                ))}
              </span>
            </MetaCell>

            <MetaCell label="Code">
              {project.links.github ? (
                <a
                  href={project.links.github}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink2 transition-colors hover:text-ink"
                >
                  <GitBranch aria-hidden="true" className="size-3.5" />
                  Repository
                </a>
              ) : (
                <span className="mono-label">Not published</span>
              )}
            </MetaCell>
          </dl>
        </div>
      </header>

      <div className="container-page py-[clamp(3rem,7vw,5rem)]">
        {project.contentStatus === "placeholder" && (
          <div className="mb-10 flex flex-col gap-3 border border-line bg-raised/40 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink2">
              This case study is being written
            </p>
            <p className="max-w-[62ch] text-sm leading-relaxed text-ink3">
              The structure below shows exactly what will be documented. No
              results, metrics or claims have been published for this project.
            </p>
          </div>
        )}

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <aside className="lg:col-span-3">
            <div className="lg:sticky lg:top-28">
              <p className="mono-label">In this study</p>
              <ol className="mt-4 space-y-2">
                {sections.map((section) => (
                  <li key={section.key}>
                    <a
                      href={`#${caseStudyAnchor(section.key)}`}
                      className="group flex items-baseline gap-3 font-mono text-[10px] uppercase tracking-[0.1em] text-ink3 transition-colors hover:text-ink"
                    >
                      <span className="text-ink3/60">{section.index}</span>
                      {section.short}
                    </a>
                  </li>
                ))}
              </ol>

              <div className="mt-8 border-t border-line pt-4">
                <p className="mono-label">Technology</p>
                {project.tech.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {project.tech.map((item) => (
                      <TechTag key={item}>{item}</TechTag>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 font-mono text-[10px] uppercase leading-relaxed tracking-[0.1em] text-ink3">
                    Stack not documented yet
                  </p>
                )}
              </div>
            </div>
          </aside>

          <div className="lg:col-span-8 lg:col-start-5">
            <CaseStudyBody caseStudy={project.caseStudy} sections={sections} />

            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              {project.links.demo ? (
                <a
                  href={project.links.demo}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn-solid"
                >
                  Live demo
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </a>
              ) : (
                <p className="mono-label">Demo not available</p>
              )}

              {project.links.github ? (
                <a
                  href={project.links.github}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn"
                >
                  <GitBranch aria-hidden="true" className="size-3.5" />
                  Source
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <nav
        aria-label="Project navigation"
        className="border-t border-line"
      >
        <div className="container-page grid gap-px bg-line sm:grid-cols-2">
          <Link
            href={`/work/${previous.slug}`}
            className="group flex flex-col gap-2 bg-bg py-8 pr-6 transition-colors hover:bg-raised/60"
          >
            <span className="mono-label flex items-center gap-2">
              <ArrowLeft
                aria-hidden="true"
                className="size-3.5 transition-transform group-hover:-translate-x-0.5"
              />
              Previous
            </span>
            <span className="text-[clamp(1.1rem,2vw,1.4rem)] text-ink2 transition-colors group-hover:text-ink">
              {previous.title}
            </span>
          </Link>

          <Link
            href={`/work/${next.slug}`}
            className="group flex flex-col items-end gap-2 bg-bg py-8 pl-6 text-right transition-colors hover:bg-raised/60"
          >
            <span className="mono-label flex items-center gap-2">
              Next
              <ArrowRight
                aria-hidden="true"
                className="size-3.5 transition-transform group-hover:translate-x-0.5"
              />
            </span>
            <span className="text-[clamp(1.1rem,2vw,1.4rem)] text-ink2 transition-colors group-hover:text-ink">
              {next.title}
            </span>
          </Link>
        </div>
      </nav>
    </article>
  );
}

function MetaCell({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-bg py-4 sm:px-4 sm:first:pl-0">
      <dt className="mono-label">{label}</dt>
      <dd className="mt-2">{children}</dd>
    </div>
  );
}
