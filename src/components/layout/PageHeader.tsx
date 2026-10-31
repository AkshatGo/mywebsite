import type { ReactNode } from "react";

interface PageHeaderProps {
  index: string;
  label: string;
  title: ReactNode;
  lede?: ReactNode;
  meta?: string;
  eyebrow?: ReactNode;
}

export function PageHeader({
  index,
  label,
  title,
  lede,
  meta = "Akshat Godika",
  eyebrow,
}: PageHeaderProps) {
  return (
    <header className="border-b border-line pb-[clamp(3rem,6vw,4.5rem)] pt-28 sm:pt-32">
      <div className="container-page">
        <div className="flex items-baseline justify-between gap-6">
          <p className="mono-label flex items-center gap-3">
            <span aria-hidden="true" className="inline-block size-[5px] bg-ink3" />
            {index} / {label}
          </p>
          <p className="mono-label hidden sm:block">{meta}</p>
        </div>

        {eyebrow}

        <h1 className="display mt-8 max-w-[18ch] text-balance text-[clamp(2.4rem,6vw,4.75rem)] text-ink">
          {title}
        </h1>

        {lede && (
          <div className="prose-body mt-6 text-ink2">{lede}</div>
        )}
      </div>
    </header>
  );
}
