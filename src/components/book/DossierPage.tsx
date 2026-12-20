import Link from "next/link";

import type { CaseBook, Dossier } from "@/data/dossiers";

/**
 * One sheet of aged paper. Typed labels (case numbers, stamps, field names)
 * use the mono face; everything meant to be read uses Inter.
 */

export type BookPage =
  | { kind: "title"; book: CaseBook }
  | { kind: "contents"; book: CaseBook }
  | { kind: "dossier-a"; book: CaseBook; dossier: Dossier }
  | { kind: "dossier-b"; book: CaseBook; dossier: Dossier };

export function bookPages(book: CaseBook): BookPage[] {
  return [
    { kind: "title", book },
    { kind: "contents", book },
    ...book.dossiers.flatMap((dossier): BookPage[] => [
      { kind: "dossier-a", book, dossier },
      { kind: "dossier-b", book, dossier },
    ]),
  ];
}

const exhibitLetters = "ABCDEFGHIJ";

function Stamp({ children, className = "" }: { children: string; className?: string }) {
  return (
    <span
      className={`inline-block -rotate-[6deg] border-2 border-[#9e2b25] px-2 py-0.5 font-mono text-[0.8125rem] font-medium uppercase tracking-[0.12em] text-[#9e2b25] opacity-85 ${className}`}
    >
      {children}
    </span>
  );
}

function PageFrame({ children, number, side }: { children: React.ReactNode; number: number; side: "left" | "right" }) {
  return (
    <div
      className="relative flex h-full flex-col bg-[#efe6d2] text-[#2a241c]"
      style={{
        backgroundImage:
          side === "left"
            ? "linear-gradient(270deg, rgba(60,40,20,0.16), rgba(60,40,20,0) 9%), radial-gradient(ellipse at 30% 20%, rgba(255,250,235,0.6), rgba(0,0,0,0) 60%)"
            : "linear-gradient(90deg, rgba(60,40,20,0.16), rgba(60,40,20,0) 9%), radial-gradient(ellipse at 70% 20%, rgba(255,250,235,0.6), rgba(0,0,0,0) 60%)",
      }}
    >
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-4 pt-6 sm:px-8 sm:pt-8">{children}</div>
      <p className={`shrink-0 px-6 pb-4 font-mono text-[0.8125rem] tabular-nums text-[#6b5d4a] sm:px-8 ${side === "left" ? "text-left" : "text-right"}`}>
        {number}
      </p>
    </div>
  );
}

function Header({ caseNo, book }: { caseNo: string; book: CaseBook }) {
  return (
    <p className="flex items-center justify-between border-b border-[#2a241c]/25 pb-2 font-mono text-[0.8125rem] uppercase tracking-[0.08em] text-[#6b5d4a]">
      <span>{book.title}</span>
      <span className="tabular-nums">{caseNo}</span>
    </p>
  );
}

export function DossierPageView({
  page,
  number,
  side,
  onJump,
}: {
  page: BookPage;
  number: number;
  side: "left" | "right";
  onJump: (dossierIndex: number) => void;
}) {
  if (page.kind === "title") {
    return (
      <PageFrame number={number} side={side}>
        <div className="flex h-full flex-col justify-center py-8">
          <p className="font-mono text-[0.8125rem] uppercase tracking-[0.12em] text-[#6b5d4a]">Akshat Godika · Library</p>
          <h2 className="mt-4 font-serif text-[clamp(2.2rem,4vw,3.2rem)] leading-[1] text-[#2a241c]">{page.book.title}</h2>
          <p className="mt-5 max-w-[42ch] text-[0.9375rem] leading-relaxed">{page.book.foreword}</p>
          <p className="mt-6 font-mono text-[0.8125rem] tabular-nums text-[#6b5d4a]">
            {page.book.dossiers.length} records · {page.book.prefix}-001 to {page.book.prefix}-
            {String(page.book.dossiers.length).padStart(3, "0")}
          </p>
        </div>
      </PageFrame>
    );
  }

  if (page.kind === "contents") {
    return (
      <PageFrame number={number} side={side}>
        <h3 className="font-serif text-[1.75rem] leading-none">Contents</h3>
        <ol className="mt-4 divide-y divide-dotted divide-[#2a241c]/30">
          {page.book.dossiers.map((dossier, index) => (
            <li key={dossier.id}>
              <button
                type="button"
                onClick={() => onJump(index)}
                className="flex min-h-10 w-full items-baseline gap-3 py-2 text-left text-[0.9375rem] transition-[color] duration-200 hover:text-[#9e2b25]"
              >
                <span className="w-[4.5rem] shrink-0 font-mono text-[0.8125rem] tabular-nums text-[#6b5d4a]">{dossier.caseNo}</span>
                <span className="flex-1">{dossier.title}</span>
              </button>
            </li>
          ))}
        </ol>
      </PageFrame>
    );
  }

  const { dossier, book } = page;

  if (page.kind === "dossier-a") {
    return (
      <PageFrame number={number} side={side}>
        <Header caseNo={dossier.caseNo} book={book} />
        <h3 className="mt-5 font-serif text-[clamp(1.9rem,3vw,2.5rem)] leading-[1]">{dossier.title}</h3>
        <p className="mt-2 text-[0.9375rem] text-[#5a4c3a]">{dossier.subtitle}</p>
        <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-y border-[#2a241c]/25 py-3">
          {dossier.fields.map((field) => (
            <div key={field.label} className="contents">
              <dt className="font-mono text-[0.8125rem] uppercase tracking-[0.06em] text-[#6b5d4a]">{field.label}</dt>
              <dd className="text-[0.9375rem] tabular-nums">{field.value}</dd>
            </div>
          ))}
        </dl>
        {dossier.opening.map((section) => (
          <section key={section.heading} className="mt-5">
            <h4 className="font-mono text-[0.8125rem] uppercase tracking-[0.08em] text-[#6b5d4a]">{section.heading}</h4>
            <p className="mt-1.5 max-w-[60ch] text-[0.9375rem] leading-relaxed">{section.body}</p>
          </section>
        ))}
        {dossier.pending.map((item) => (
          <section key={item} className="mt-5">
            <h4 className="font-mono text-[0.8125rem] uppercase tracking-[0.08em] text-[#6b5d4a]">{item.split(":")[0]}</h4>
            <p className="mt-1.5 flex flex-wrap items-center gap-3 text-[0.9375rem] text-[#5a4c3a]">
              <span className="inline-block h-[1.1em] w-40 border-b border-dashed border-[#2a241c]/50" aria-hidden="true" />
              <Stamp>Not yet recorded</Stamp>
            </p>
          </section>
        ))}
      </PageFrame>
    );
  }

  return (
    <PageFrame number={number} side={side}>
      <Header caseNo={dossier.caseNo} book={book} />
      {dossier.findings.length === 0 ? (
        <p className="mt-6 text-[0.9375rem] text-[#5a4c3a]">No further findings on file.</p>
      ) : null}
      {dossier.findings.map((section) => (
        <section key={section.heading} className="mt-5">
          <div className="flex items-center justify-between gap-3">
            <h4 className="font-mono text-[0.8125rem] uppercase tracking-[0.08em] text-[#6b5d4a]">{section.heading}</h4>
            {section.stamp ? <Stamp>{section.stamp}</Stamp> : null}
          </div>
          <p className="mt-1.5 max-w-[60ch] text-[0.9375rem] leading-relaxed">{section.body}</p>
        </section>
      ))}
      {dossier.exhibits.length ? (
        <section className="mt-6 border-t border-[#2a241c]/25 pt-4">
          <h4 className="font-mono text-[0.8125rem] uppercase tracking-[0.08em] text-[#6b5d4a]">Exhibits</h4>
          <ul className="mt-2 flex flex-wrap gap-2">
            {dossier.exhibits.map((exhibit, index) => {
              const label = `Exhibit ${exhibitLetters[index] ?? index + 1}: ${exhibit.label}`;
              const className =
                "inline-flex min-h-10 items-center border border-[#2a241c]/40 bg-[#f7f0df] px-3 text-[0.8125rem] shadow-[2px_2px_0_rgba(42,36,28,0.15)] transition-[color,border-color] duration-200 hover:border-[#9e2b25] hover:text-[#9e2b25]";
              return (
                <li key={exhibit.href}>
                  {exhibit.href.startsWith("/") ? (
                    <Link href={exhibit.href} className={className}>
                      {label}
                    </Link>
                  ) : (
                    <a href={exhibit.href} target="_blank" rel="noreferrer" className={className}>
                      {label} ↗
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </PageFrame>
  );
}
