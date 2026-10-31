import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/types/content";
import { laboratories } from "@/data/laboratories";
import { TechTag } from "@/components/ui/TechTag";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/cn";

const disciplineNames = new Map(
  laboratories.map((laboratory) => [laboratory.id, laboratory.name]),
);

const statusLabel: Record<Project["status"], string> = {
  shipped: "Shipped",
  "in-progress": "In progress",
  experiment: "Experiment",
};

interface ProjectCardProps {
  project: Project;
  size?: "default" | "feature";
  className?: string;
}

export function ProjectCard({
  project,
  size = "default",
  className,
}: ProjectCardProps) {
  return (
    <Link
      href={`/work/${project.slug}`}
      className={cn(
        "group relative flex h-full flex-col justify-between gap-10",
        "border border-line bg-bg p-6 transition-colors duration-300",
        "hover:border-linestrong hover:bg-raised sm:p-8",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <span className="mono-label">{project.index}</span>
        <span className="mono-label max-w-[60%] text-right">
          {project.category}
        </span>
      </div>

      <div>
        <h3
          className={cn(
            "display text-balance text-ink",
            size === "feature"
              ? "text-[clamp(1.9rem,4vw,3rem)]"
              : "text-[clamp(1.6rem,3vw,2.25rem)]",
          )}
        >
          {project.title}
        </h3>

        <p className="mt-3 max-w-[48ch] text-sm leading-relaxed text-ink2">
          {project.summary}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-1.5">
          {project.disciplines.map((discipline) => (
            <TechTag key={discipline}>{disciplineNames.get(discipline)}</TechTag>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
        {project.contentStatus === "placeholder" ? (
          <StatusBadge>Case study in progress</StatusBadge>
        ) : (
          <StatusBadge tone="active">{statusLabel[project.status]}</StatusBadge>
        )}
        <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink3 transition-colors group-hover:text-ink">
          <span className="hidden sm:inline">Open case study</span>
          <ArrowUpRight
            aria-hidden="true"
            className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </Link>
  );
}
