import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ResearchEntry } from "@/types/content";
import { researchKinds } from "@/data/research";
import { StatusBadge } from "@/components/ui/StatusBadge";

const statusLabel: Record<ResearchEntry["status"], string> = {
  ongoing: "Ongoing",
  complete: "Complete",
  unpublished: "Unpublished",
};

export function ResearchList({ entries }: { entries: ResearchEntry[] }) {
  return (
    <ul className="mt-12 border-t border-line">
      {entries.map((entry) => (
        <li key={entry.id} className="border-b border-line py-8 sm:py-9">
          <div className="grid gap-6 lg:grid-cols-12 lg:gap-6">
            <div className="lg:col-span-2">
              <span className="mono-label">{researchKinds[entry.kind]}</span>
              <p className="mono-label mt-1 text-ink3/80">
                {entry.year ?? "Year tbc"}
              </p>
            </div>

            <div className="lg:col-span-6">
              <h3 className="text-[clamp(1.4rem,2.4vw,1.85rem)] leading-tight text-ink">
                {entry.title}
              </h3>
              <p className="mono-label mt-2">{entry.area}</p>
              {entry.abstract && (
                <p className="mt-4 max-w-[56ch] text-sm leading-relaxed text-ink2">
                  {entry.abstract}
                </p>
              )}
              {!entry.methodology && (
                <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.1em] text-ink3">
                  Method, findings and limitations — not yet published
                </p>
              )}
            </div>

            <div className="flex flex-col items-start gap-3 lg:col-span-4 lg:items-end lg:text-right">
              <StatusBadge tone={entry.status === "ongoing" ? "active" : "muted"}>
                {statusLabel[entry.status]}
              </StatusBadge>

              {entry.citation ? (
                <p className="max-w-[34ch] font-mono text-[10px] leading-relaxed tracking-[0.06em] text-ink3">
                  {entry.citation}
                </p>
              ) : (
                <p className="mono-label">No publication listed</p>
              )}

              {entry.projectSlug && (
                <Link
                  href={`/work/${entry.projectSlug}`}
                  className="group inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink2 transition-colors hover:text-ink"
                >
                  Related project
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
