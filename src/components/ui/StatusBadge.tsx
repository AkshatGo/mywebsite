import { cn } from "@/lib/cn";

interface StatusBadgeProps {
  children: React.ReactNode;
  tone?: "muted" | "active";
  className?: string;
}

/**
 * Small mono status marker. Used for the content-placeholder system and
 * for project status. Never used to imply a result that does not exist.
 */
export function StatusBadge({
  children,
  tone = "muted",
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 border px-2 py-[3px]",
        "font-mono text-[10px] uppercase leading-none tracking-[0.12em]",
        tone === "muted"
          ? "border-line text-ink3"
          : "border-linestrong text-ink2",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-block size-[4px] rounded-full",
          tone === "muted" ? "bg-ink3" : "bg-ink",
        )}
      />
      {children}
    </span>
  );
}
