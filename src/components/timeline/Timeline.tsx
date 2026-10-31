import type { TimelineEntry } from "@/types/content";
import { timelineKindLabels } from "@/data/timeline";

interface TimelineProps {
  entries: TimelineEntry[];
}

export function Timeline({ entries }: TimelineProps) {
  if (entries.length === 0) {
    return <TimelineEmptyState />;
  }

  return (
    <ol className="mt-12 border-t border-line">
      {entries.map((entry) => (
        <li key={entry.id} className="border-b border-line">
          <div className="grid gap-4 py-7 sm:grid-cols-12 sm:gap-6">
            <div className="sm:col-span-2">
              <p className="mono-value text-ink">{entry.year ?? "—"}</p>
            </div>
            <div className="sm:col-span-3">
              <p className="mono-label">{timelineKindLabels[entry.kind]}</p>
            </div>
            <div className="sm:col-span-7">
              <h3 className="text-[clamp(1.2rem,2vw,1.5rem)] text-ink">
                {entry.title}
              </h3>
              {entry.description && (
                <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-ink2">
                  {entry.description}
                </p>
              )}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

/**
 * Honest empty state. The structure is real; the dates are not invented.
 */
function TimelineEmptyState() {
  const axes = ["Education", "Research", "Projects", "Milestones"];

  return (
    <div className="mt-12 border border-line bg-raised/40 p-6 sm:p-10">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <ol className="flex w-full max-w-xl flex-col gap-5">
          {axes.map((axis) => (
            <li key={axis} className="flex items-center gap-4">
              <span aria-hidden="true" className="size-1.5 shrink-0 bg-ink3" />
              <span className="mono-label w-24 shrink-0">{axis}</span>
              <span aria-hidden="true" className="h-px flex-1 bg-line" />
              <span className="mono-label">Awaiting verified date</span>
            </li>
          ))}
        </ol>

        <p className="max-w-[34ch] text-sm leading-relaxed text-ink3">
          The trajectory is kept deliberately empty until every entry can be
          verified. Nothing here is inferred.
        </p>
      </div>
    </div>
  );
}
