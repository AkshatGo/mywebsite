import type { CaseStudy } from "@/types/content";
import { cn } from "@/lib/cn";

const sections: Array<{
  key: keyof CaseStudy;
  index: string;
  label: string;
  pending: string;
}> = [
  {
    key: "problem",
    index: "01",
    label: "Problem",
    pending: "The problem statement has not been written yet.",
  },
  {
    key: "motivation",
    index: "02",
    label: "Motivation",
    pending: "Why this was worth building is not documented yet.",
  },
  {
    key: "researchGap",
    index: "03",
    label: "Research gap",
    pending: "Existing work and the gap this addresses are not documented yet.",
  },
  {
    key: "architecture",
    index: "04",
    label: "Technical architecture",
    pending: "The system architecture has not been documented yet.",
  },
  {
    key: "methodology",
    index: "05",
    label: "Methodology",
    pending: "Method and evaluation approach are not documented yet.",
  },
  {
    key: "implementation",
    index: "06",
    label: "Implementation",
    pending: "Implementation notes are not documented yet.",
  },
  {
    key: "results",
    index: "07",
    label: "Results & evaluation",
    pending: "No results have been published. Numbers will appear only when measured.",
  },
  {
    key: "limitations",
    index: "08",
    label: "Limitations",
    pending: "Limitations are not documented yet.",
  },
  {
    key: "future",
    index: "09",
    label: "Future work",
    pending: "Next steps are not documented yet.",
  },
];

export function CaseStudyBody({ caseStudy }: { caseStudy: CaseStudy }) {
  return (
    <div className="border-t border-line">
      {sections.map((section) => {
        const content = caseStudy[section.key];
        const isDiagram = section.key === "architecture";

        return (
          <section
            key={section.key}
            id={`section-${section.key}`}
            className="grid gap-4 border-b border-line py-9 sm:grid-cols-12 sm:gap-6"
          >
            <div className="sm:col-span-3">
              <p className="mono-label">{section.index}</p>
              <h2 className="mt-2 text-[clamp(1.1rem,1.8vw,1.35rem)] leading-snug text-ink">
                {section.label}
              </h2>
            </div>

            <div className="sm:col-span-8 sm:col-start-5">
              {content ? (
                <p className="max-w-[62ch] text-[0.95rem] leading-relaxed text-ink2">
                  {content}
                </p>
              ) : isDiagram ? (
                <DiagramPlaceholder label={section.label} />
              ) : (
                <PendingNote>{section.pending}</PendingNote>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function PendingNote({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "border border-dashed border-line px-4 py-4",
        "font-mono text-[11px] uppercase leading-relaxed tracking-[0.1em] text-ink3",
        className,
      )}
    >
      <span className="mb-1 block text-ink3/70">Documentation pending</span>
      <span className="normal-case tracking-normal">{children}</span>
    </div>
  );
}

/**
 * A generated, deliberately empty diagram frame. It shows the shape of the
 * documentation that will exist rather than inventing a system design.
 */
function DiagramPlaceholder({ label }: { label: string }) {
  return (
    <div className="relative border border-line bg-raised/30 p-4">
      <svg
        aria-hidden="true"
        viewBox="0 0 400 160"
        className="h-auto w-full text-ink3/35"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      >
        <rect x="8" y="8" width="384" height="144" strokeDasharray="4 6" />
        <rect x="40" y="60" width="88" height="40" />
        <rect x="160" y="60" width="88" height="40" />
        <rect x="280" y="60" width="80" height="40" />
        <path d="M128 80h32M248 80h32" strokeDasharray="3 4" />
        <path d="M84 100v24h120v-24" strokeDasharray="3 4" />
        <circle cx="84" cy="80" r="3" />
        <circle cx="324" cy="80" r="3" />
      </svg>

      <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-ink3">
        {label} — awaiting verified design
      </p>
    </div>
  );
}
