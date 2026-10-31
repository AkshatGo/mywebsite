"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Minus, Plus } from "lucide-react";

import { LabGlyph } from "@/components/laboratories/LabGlyph";
import { TechTag } from "@/components/ui/TechTag";
import { laboratories } from "@/data/laboratories";
import { getProjectsByDiscipline } from "@/data/projects";
import { cn } from "@/lib/cn";

/**
 * The four laboratories as doors: one open at a time, keyboard operable,
 * with the related projects revealed inside the room.
 */
export function LaboratoryExplorer() {
  const [open, setOpen] = useState<string | null>(laboratories[0]?.id ?? null);
  const reduceMotion = useReducedMotion();

  return (
    <ul className="mt-12 border-t border-line">
      {laboratories.map((laboratory) => {
        const isOpen = open === laboratory.id;
        const related = getProjectsByDiscipline(laboratory.id);

        return (
          <li key={laboratory.id} className="border-b border-line">
            <h3>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : laboratory.id)}
                aria-expanded={isOpen}
                className={cn(
                  "group grid w-full grid-cols-12 items-center gap-x-4 gap-y-2 py-6 text-left sm:py-7",
                  "transition-colors duration-300 hover:bg-raised/50",
                  isOpen && "bg-raised/30",
                )}
              >
                <span className="col-span-2 mono-label sm:col-span-1">
                  {laboratory.index}
                </span>

                <span className="col-span-8 sm:col-span-4">
                  <span className="block text-[clamp(1.3rem,2.4vw,1.7rem)] leading-tight text-ink">
                    {laboratory.name}
                  </span>
                  <span className="mono-label mt-1 block sm:hidden">
                    {laboratory.short}
                  </span>
                </span>

                <span className="col-span-12 hidden max-w-[46ch] text-sm text-ink2 sm:col-span-4 sm:block">
                  {laboratory.short}
                </span>

                <span className="col-span-2 flex items-center justify-end gap-4 sm:col-span-3">
                  <span className="mono-label hidden whitespace-nowrap md:block">
                    {related.length} {related.length === 1 ? "project" : "projects"}
                  </span>
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center border border-line text-ink3 transition-colors group-hover:border-linestrong group-hover:text-ink"
                  >
                    {isOpen ? (
                      <Minus className="size-3.5" />
                    ) : (
                      <Plus className="size-3.5" />
                    )}
                  </span>
                </span>
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key={`${laboratory.id}-panel`}
                  id={`laboratory-${laboratory.id}`}
                  initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="grid gap-8 pb-9 lg:grid-cols-12 lg:gap-6">
                    <div className="hidden lg:col-span-1 lg:block" />

                    <div className="lg:col-span-4">
                      <p className="max-w-[46ch] text-sm leading-relaxed text-ink2">
                        {laboratory.description}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {laboratory.focus.map((item) => (
                          <TechTag key={item}>{item}</TechTag>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-4 lg:col-start-6">
                      <p className="mono-label">Inside this room</p>
                      {related.length > 0 ? (
                        <ul className="mt-3 space-y-1">
                          {related.map((project) => (
                            <li key={project.slug}>
                              <Link
                                href={`/work/${project.slug}`}
                                className="group flex items-baseline justify-between gap-3 border-b border-line/70 py-2.5 transition-colors hover:border-linestrong"
                              >
                                <span className="flex flex-col">
                                  <span className="text-sm text-ink2 transition-colors group-hover:text-ink">
                                    {project.title}
                                  </span>
                                  <span className="mono-label mt-0.5">
                                    {project.category}
                                  </span>
                                </span>
                                <ArrowUpRight
                                  aria-hidden="true"
                                  className="size-3.5 shrink-0 text-ink3 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                                />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mono-label mt-3">No projects filed yet</p>
                      )}
                    </div>

                    <div className="lg:col-span-2 lg:col-start-11">
                      <div className="ml-auto size-24 text-ink3/70 sm:size-28">
                        <LabGlyph discipline={laboratory.id} />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}
