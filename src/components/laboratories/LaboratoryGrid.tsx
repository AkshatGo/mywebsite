import { ArrowUpRight } from "lucide-react";
import { laboratories } from "@/data/laboratories";
import { getProjectsByDiscipline } from "@/data/projects";
import { cn } from "@/lib/cn";

/**
 * Phase 1: a composed, hover-responsive list of the four disciplines.
 * Phase 3 adds disclosure/filtering on top of the same data.
 */
export function LaboratoryGrid() {
  return (
    <ul className="mt-12 border-t border-line">
      {laboratories.map((laboratory) => {
        const projectCount = getProjectsByDiscipline(laboratory.id).length;

        return (
          <li key={laboratory.id} className="border-b border-line">
            <div
              className={cn(
                "group grid grid-cols-12 items-start gap-x-4 gap-y-3 py-7",
                "transition-colors duration-300 hover:bg-raised/60 sm:gap-x-6 sm:px-2",
              )}
            >
              <div className="col-span-12 flex items-center justify-between sm:col-span-1">
                <span className="mono-label">{laboratory.index}</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 text-ink3 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink sm:hidden"
                />
              </div>

              <div className="col-span-12 sm:col-span-4">
                <h3 className="text-[clamp(1.35rem,2.4vw,1.75rem)] leading-tight text-ink">
                  {laboratory.name}
                </h3>
                <p className="mono-label mt-2">{laboratory.short}</p>
              </div>

              <p className="col-span-12 max-w-[52ch] text-sm leading-relaxed text-ink2 sm:col-span-5">
                {laboratory.description}
              </p>

              <div className="col-span-12 flex items-center justify-between gap-4 sm:col-span-2 sm:flex-col sm:items-end sm:justify-start">
                <span className="mono-label whitespace-nowrap">
                  {projectCount} {projectCount === 1 ? "project" : "projects"}
                </span>
                <span className="mono-label hidden text-right sm:block">
                  {laboratory.focus[0]}
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="hidden size-4 text-ink3 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink sm:block"
                />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
