"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

import { ProjectCard } from "@/components/projects/ProjectCard";
import { laboratories } from "@/data/laboratories";
import type { DisciplineId, Project } from "@/types/content";
import { cn } from "@/lib/cn";

type Filter = DisciplineId | "all";

const shortLabels: Record<DisciplineId, string> = {
  software: "Software",
  ai: "AI & ML",
  research: "Research",
  embedded: "Prototyping",
};

const options: Array<{ id: Filter; label: string }> = [
  { id: "all", label: "All work" },
  ...laboratories.map((laboratory) => ({
    id: laboratory.id as Filter,
    label: shortLabels[laboratory.id],
  })),
];

export function WorkExplorer({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const reduceMotion = useReducedMotion();

  const visible = useMemo(
    () =>
      filter === "all"
        ? projects
        : projects.filter((project) => project.disciplines.includes(filter)),
    [filter, projects],
  );

  return (
    <div>
      <div className="flex flex-col gap-4 border-b border-line pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filter projects by discipline"
          className="flex flex-wrap gap-2"
        >
          {options.map((option) => {
            const count =
              option.id === "all"
                ? projects.length
                : projects.filter((project) =>
                    project.disciplines.includes(option.id as DisciplineId),
                  ).length;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setFilter(option.id)}
                aria-pressed={filter === option.id}
                className={cn(
                  "inline-flex items-center gap-2 border px-3 py-2",
                  "font-mono text-[10px] uppercase tracking-[0.1em] transition-colors",
                  filter === option.id
                    ? "border-linestrong bg-ink/[0.06] text-ink"
                    : "border-line text-ink3 hover:border-linestrong hover:text-ink2",
                )}
              >
                {option.label}
                <span className="text-ink3/70">{String(count).padStart(2, "0")}</span>
              </button>
            );
          })}
        </div>

        <p aria-live="polite" className="mono-label whitespace-nowrap">
          Showing {String(visible.length).padStart(2, "0")} of{" "}
          {String(projects.length).padStart(2, "0")}
        </p>
      </div>

      <motion.div
        key={filter}
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="mt-10 grid gap-5 lg:grid-cols-12"
      >
        {visible.map((project, index) => (
          <div
            key={project.slug}
            className={cn(
              "h-full",
              visible.length === 1
                ? "lg:col-span-8"
                : index % 2 === 0
                  ? "lg:col-span-7"
                  : "lg:col-span-5",
            )}
          >
            <ProjectCard project={project} className="h-full" />
          </div>
        ))}
      </motion.div>
    </div>
  );
}
