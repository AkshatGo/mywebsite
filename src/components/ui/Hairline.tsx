import { cn } from "@/lib/cn";

export function Hairline({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("h-px w-full bg-line", className)} />;
}
