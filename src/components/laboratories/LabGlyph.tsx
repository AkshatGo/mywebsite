import type { DisciplineId } from "@/types/content";
import { cn } from "@/lib/cn";

/**
 * One hairline mark per discipline. Drawn, not imported, so each room has a
 * distinct diagram language without ship-weight.
 */
export function LabGlyph({
  discipline,
  className,
}: {
  discipline: DisciplineId;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={cn("size-full", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="square"
    >
      {discipline === "software" && (
        <>
          <rect x="7" y="9" width="38" height="28" />
          <rect x="13" y="15" width="38" height="28" />
          <rect x="19" y="21" width="26" height="16" />
          <path d="M7 48h18M31 48h26" />
          <path d="M7 54h10" />
        </>
      )}

      {discipline === "ai" && (
        <>
          <circle cx="32" cy="14" r="4" />
          <circle cx="14" cy="44" r="4" />
          <circle cx="50" cy="42" r="4" />
          <circle cx="32" cy="34" r="5" />
          <path d="M32 18v11M28 37 17 42M36 37l11 3M19 44h23" strokeDasharray="2 3" />
          <path d="M8 56h48" />
        </>
      )}

      {discipline === "research" && (
        <>
          <circle cx="32" cy="30" r="18" />
          <circle cx="32" cy="30" r="9" />
          <path d="M32 6v48M8 30h48" />
          <path d="M32 24v12M26 30h12" />
          <path d="M8 56h48" />
        </>
      )}

      {discipline === "embedded" && (
        <>
          <rect x="20" y="18" width="24" height="24" />
          <rect x="26" y="24" width="12" height="12" />
          <path d="M26 18V10M32 18V10M38 18V10M26 42v8M32 42v8M38 42v8M20 24h-8M20 32h-8M20 40h-8M44 24h8M44 32h8M44 40h8" />
          <path d="M8 56h48" />
        </>
      )}
    </svg>
  );
}
