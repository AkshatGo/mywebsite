import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";

import type { Exhibit } from "@/data/exhibits";
import type { LibraryShelf } from "@/data/library";
import { cn } from "@/lib/cn";
import { site } from "@/lib/site";

/**
 * Dark panels over the day-lit library. Square corners, tonal surfaces,
 * one brass accent. Hidden panels leave the accessibility tree too.
 */

const panelBase =
  "absolute z-20 bg-[#111110]/95 text-ink transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

const linkClass =
  "inline-flex min-h-11 items-center gap-2 text-sm text-ink underline decoration-[#c9a45c] decoration-2 underline-offset-[6px] transition-[color] duration-200 hover:text-[#c9a45c]";

const primaryClass =
  "inline-flex min-h-11 items-center gap-2 bg-ink px-5 text-sm font-medium text-bg transition-[background-color] duration-200 hover:bg-[#c9a45c]";

function visibility(visible: boolean, from: string) {
  return visible ? "opacity-100" : cn("pointer-events-none opacity-0", from);
}

export function EntrancePanel({ visible, onExplore }: { visible: boolean; onExplore: () => void }) {
  return (
    <section
      aria-label="Entrance"
      aria-hidden={!visible}
      inert={!visible}
      className={cn(
        panelBase,
        "bottom-[max(1.25rem,4svh)] left-[var(--gutter)] right-[var(--gutter)] max-w-[30rem] border-t-2 border-[#c9a45c] p-6 sm:p-8",
        visibility(visible, "translate-y-3"),
      )}
    >
      <h1 className="text-[clamp(2.6rem,6vw,4.25rem)] leading-[0.98] text-ink">{site.name}</h1>
      <p className="mt-4 max-w-[46ch] text-ink2">
        Third-year computer science student. I build AI systems end to end and learn by shipping
        them. Every shelf in here holds real work.
      </p>
      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" onClick={onExplore} className={primaryClass}>
          Explore the library <ArrowRight className="size-4" aria-hidden="true" />
        </button>
        <Link href="/quick-index" className={linkClass}>
          Quick index
        </Link>
      </div>
      <p className="mt-6 text-[0.8125rem] text-ink3">Or scroll to walk in.</p>
    </section>
  );
}

export function ShelfPanel({
  shelf,
  visible,
  onEnter,
  buttonRef,
}: {
  shelf: LibraryShelf;
  visible: boolean;
  onEnter: () => void;
  buttonRef: (element: HTMLButtonElement | null) => void;
}) {
  // The panel sits across the aisle from its shelf, so it never covers the books.
  const onRight = shelf.side === "left";
  return (
    <section
      aria-label={shelf.name}
      aria-hidden={!visible}
      inert={!visible}
      className={cn(
        panelBase,
        "inset-x-3 bottom-3 max-h-[44svh] overflow-y-auto p-5 md:inset-x-auto md:bottom-auto md:top-1/2 md:max-h-[74svh] md:w-[min(26rem,34vw)] md:-translate-y-1/2 md:p-7",
        onRight ? "md:right-[var(--gutter)]" : "md:left-[var(--gutter)]",
        visible ? "opacity-100" : cn("pointer-events-none opacity-0", onRight ? "md:translate-x-3" : "md:-translate-x-3"),
      )}
    >
      <h2 className="text-[clamp(1.9rem,3vw,2.6rem)] text-ink">{shelf.name}</h2>
      <p className="mt-3 text-[0.9375rem] text-ink2">{shelf.blurb}</p>
      <button ref={buttonRef} type="button" onClick={onEnter} className={cn(primaryClass, "mt-5")}>
        <BookOpen className="size-4" aria-hidden="true" /> Enter this shelf
      </button>
      <ul className="mt-5 divide-y divide-[color:var(--line)] border-y border-[color:var(--line)]">
        {shelf.books.map((book) => (
          <li key={book.id}>
            {book.href ? (
              <Link
                href={book.href}
                className="flex min-h-11 items-baseline justify-between gap-4 py-2.5 text-[0.9375rem] text-ink transition-[color] duration-200 hover:text-[#c9a45c]"
              >
                <span>{book.title}</span>
                {book.note ? (
                  <span className="shrink-0 font-mono text-[0.8125rem] tabular-nums text-ink3">{book.note}</span>
                ) : null}
              </Link>
            ) : (
              <span className="flex min-h-11 items-center py-2.5 text-[0.9375rem]">{book.title}</span>
            )}
          </li>
        ))}
      </ul>
      <Link href={shelf.href} className={cn(linkClass, "mt-4")}>
        {shelf.hrefLabel} <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </section>
  );
}

/** Shown while the visitor stands inside a shelf. */
export function EnteredBar({ shelf, onLeave }: { shelf: LibraryShelf | null; onLeave: () => void }) {
  const visible = shelf !== null;
  return (
    <div
      aria-hidden={!visible}
      inert={!visible}
      className={cn(
        panelBase,
        "left-[var(--gutter)] top-[5.5rem] flex max-w-[calc(100vw-2*var(--gutter))] flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3",
        visibility(visible, "-translate-y-2"),
      )}
    >
      <p className="font-serif text-[1.5rem] leading-none">{shelf?.name}</p>
      <button type="button" onClick={onLeave} className={linkClass}>
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to the aisle
      </button>
    </div>
  );
}

export function ExhibitPanel({ exhibit, visible }: { exhibit: Exhibit; visible: boolean }) {
  return (
    <section
      aria-label={`Exhibit: ${exhibit.name}`}
      aria-hidden={!visible}
      inert={!visible}
      className={cn(
        panelBase,
        "bottom-[max(1rem,3svh)] left-1/2 w-[min(36rem,calc(100vw-1.5rem))] -translate-x-1/2 border-t-2 border-[#c9a45c] p-5 sm:p-6",
        visible ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0",
      )}
    >
      <p className="font-mono text-[0.8125rem] uppercase tracking-[0.1em] text-[#c9a45c]">Exhibition hall</p>
      <h2 className="mt-2 text-[clamp(1.8rem,3.4vw,2.5rem)] text-ink">{exhibit.name}</h2>
      <dl className="mt-4 grid gap-3 text-[0.9375rem] sm:grid-cols-[8.5rem_1fr]">
        <dt className="text-ink3">How I learned it</dt>
        <dd className="text-ink2">{exhibit.firstContact ?? "Not written down yet."}</dd>
        <dt className="text-ink3">Proven in</dt>
        <dd>
          {exhibit.proof.length ? (
            <span className="flex flex-wrap gap-x-4 gap-y-1">
              {exhibit.proof.map((project) => (
                <Link
                  key={project.slug}
                  href={`/work/${project.slug}`}
                  className="text-ink underline decoration-[#c9a45c] underline-offset-4 transition-[color] duration-200 hover:text-[#c9a45c]"
                >
                  {project.title}
                </Link>
              ))}
            </span>
          ) : (
            <span className="text-ink2">No public project yet.</span>
          )}
        </dd>
      </dl>
    </section>
  );
}

export function DeskPanel({ visible }: { visible: boolean }) {
  return (
    <section
      aria-label="The librarian's desk"
      aria-hidden={!visible}
      inert={!visible}
      className={cn(
        panelBase,
        "bottom-[max(1.25rem,4svh)] left-[var(--gutter)] right-[var(--gutter)] max-w-[34rem] border-t-2 border-[#c9a45c] p-6 sm:p-8",
        visibility(visible, "translate-y-3"),
      )}
    >
      <h2 className="text-[clamp(2rem,4vw,3rem)] text-ink">The librarian&apos;s desk</h2>
      <p className="mt-4 max-w-[58ch] text-ink2">
        I&apos;m {site.name}, a B.Tech CSE student at NIIT University, looking for a data science,
        machine learning or backend engineering internship from January 2027.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link href="/contact" className={primaryClass}>
          Get in touch <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <Link href="/quick-index" className={linkClass}>
          Quick index
        </Link>
        <a href={site.links.github} target="_blank" rel="noreferrer" className={linkClass}>
          GitHub <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
