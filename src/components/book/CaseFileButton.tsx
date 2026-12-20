"use client";

import { useRef, useState } from "react";
import { BookOpen } from "lucide-react";

import { caseBooks } from "@/data/dossiers";

import { BookReader } from "./BookReader";

/** Opens a project's dossier in the case book, from its own page. */
export function CaseFileButton({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const book = caseBooks["case-files"];
  const index = book?.dossiers.findIndex((dossier) => dossier.id === slug) ?? -1;
  if (!book || index < 0) return null;

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center gap-2 bg-ink px-5 text-sm font-medium text-bg transition-[background-color] duration-200 hover:bg-[#c9a45c]"
      >
        <BookOpen className="size-4" aria-hidden="true" /> Open the case file
      </button>
      {open ? (
        <BookReader
          book={book}
          startAt={index + 1}
          onClose={() => {
            setOpen(false);
            window.setTimeout(() => button.current?.focus(), 50);
          }}
        />
      ) : null}
    </>
  );
}
