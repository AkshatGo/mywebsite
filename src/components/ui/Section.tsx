import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SectionProps {
  id: string;
  index: string;
  label: string;
  title?: ReactNode;
  lede?: ReactNode;
  meta?: string;
  children?: ReactNode;
  className?: string;
  headingLevel?: "h1" | "h2";
}

export function Section({
  id,
  index,
  label,
  title,
  lede,
  meta = "Portfolio / 2026",
  children,
  className,
  headingLevel = "h2",
}: SectionProps) {
  const Heading = headingLevel;

  return (
    <section
      id={id}
      aria-labelledby={title ? `${id}-title` : undefined}
      className={cn(
        "relative scroll-mt-24 border-t border-line py-[var(--section-y)]",
        className,
      )}
    >
      <div className="container-page">
        <div className="flex items-baseline justify-between gap-6">
          <p className="mono-label flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-block size-[5px] shrink-0 bg-ink3"
            />
            {index} / {label}
          </p>
          <p className="mono-label hidden sm:block">{meta}</p>
        </div>

        {(title || lede) && (
          <header className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-6">
            {title && (
              <Heading
                id={`${id}-title`}
                className={cn(
                  "display text-balance lg:col-span-7",
                  headingLevel === "h1"
                    ? "text-[clamp(2.25rem,5vw,4rem)]"
                    : "text-[clamp(2rem,4.4vw,3.5rem)]",
                )}
              >
                {title}
              </Heading>
            )}
            {lede && (
              <div className="prose-body lg:col-span-5 lg:pt-2">{lede}</div>
            )}
          </header>
        )}

        {children}
      </div>
    </section>
  );
}
