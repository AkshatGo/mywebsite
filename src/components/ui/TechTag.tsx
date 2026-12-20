import { cn } from "@/lib/cn";

interface TechTagProps {
  children: React.ReactNode;
  className?: string;
}

export function TechTag({ children, className }: TechTagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center border border-line px-2 py-[3px]",
        "font-mono text-[0.8125rem] leading-none text-ink3",
        className,
      )}
    >
      {children}
    </span>
  );
}
