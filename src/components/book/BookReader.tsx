"use client";

import { createPortal } from "react-dom";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight, Volume2, VolumeX, X } from "lucide-react";
import { useReducedMotion } from "motion/react";

import type { CaseBook } from "@/data/dossiers";
import { usePageFlipSound } from "@/hooks/usePageFlipSound";

import { DossierPageView, bookPages, type BookPage } from "./DossierPage";

const FLIP_MS = 650;

interface Flip {
  from: number;
  to: number;
  dir: 1 | -1;
}

const SPREAD_QUERY = "(min-width: 900px)";

function subscribeSpread(callback: () => void) {
  const query = window.matchMedia(SPREAD_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function useSpread(): boolean {
  return useSyncExternalStore(
    subscribeSpread,
    () => window.matchMedia(SPREAD_QUERY).matches,
    () => false,
  );
}

/**
 * The open case book: a two-page spread on wide screens, one page on phones.
 * Click the arrows, use the arrow keys, or swipe to turn pages; Esc closes.
 */
export function BookReader({
  book,
  startAt = 0,
  onClose,
}: {
  book: CaseBook;
  /** Index of the dossier to open at, or 0 for the title page. */
  startAt?: number;
  onClose: () => void;
}) {
  const pages = useMemo(() => bookPages(book), [book]);
  const spread = useSpread();
  const perView = spread ? 2 : 1;
  const reduceMotion = useReducedMotion() ?? false;
  const [sound, setSound] = useState(false);
  const playFlip = usePageFlipSound(sound);

  const [position, setPosition] = useState(() => (startAt > 0 ? 2 + (startAt - 1) * 2 : 0));
  const [flip, setFlip] = useState<Flip | null>(null);
  const timer = useRef<number | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const pointer = useRef<number | null>(null);

  // A spread always starts on an even page.
  const view = spread ? position - (position % 2) : position;
  const lastView = spread ? pages.length - 2 : pages.length - 1;

  useEffect(() => {
    closeButton.current?.focus();
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  const turnTo = useCallback(
    (target: number) => {
      const next = Math.max(0, Math.min(lastView, spread ? target - (target % 2) : target));
      if (next === view || flip) return;
      playFlip();
      if (reduceMotion) {
        setPosition(next);
        return;
      }
      setFlip({ from: view, to: next, dir: next > view ? 1 : -1 });
      setPosition(next);
      timer.current = window.setTimeout(() => setFlip(null), FLIP_MS);
    },
    [flip, lastView, playFlip, reduceMotion, spread, view],
  );

  const next = useCallback(() => turnTo(view + perView), [perView, turnTo, view]);
  const previous = useCallback(() => turnTo(view - perView), [perView, turnTo, view]);
  const jump = useCallback((dossierIndex: number) => turnTo(2 + dossierIndex * 2), [turnTo]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowRight") next();
      else if (event.key === "ArrowLeft") previous();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, onClose, previous]);

  const onPointerDown = (event: PointerEvent) => {
    pointer.current = event.clientX;
  };
  const onPointerUp = (event: PointerEvent) => {
    if (pointer.current === null) return;
    const dx = event.clientX - pointer.current;
    pointer.current = null;
    if (Math.abs(dx) < 50) return;
    if (dx < 0) next();
    else previous();
  };

  const page = (index: number, side: "left" | "right") => {
    const item: BookPage | undefined = pages[index];
    return item ? (
      <DossierPageView page={item} number={index + 1} side={side} onJump={jump} />
    ) : (
      <div className="h-full bg-[#efe6d2]" />
    );
  };

  const leftIndex = flip && flip.dir > 0 ? flip.from : view;
  const rightIndex = flip && flip.dir < 0 ? flip.from + 1 : view + 1;
  const singleIndex = flip && flip.dir < 0 ? flip.from : view;

  const showing = spread
    ? `Pages ${view + 1}–${Math.min(view + 2, pages.length)} of ${pages.length}`
    : `Page ${view + 1} of ${pages.length}`;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${book.title} case book`}
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#111110]/97 px-3 py-4 sm:px-6"
    >
      <div className="mb-3 flex w-full max-w-[1120px] items-center justify-between gap-4 text-ink">
        <p className="font-serif text-[1.5rem] leading-none sm:text-[1.9rem]">{book.title}</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSound((value) => !value)}
            aria-pressed={sound}
            className="inline-flex min-h-11 items-center gap-2 px-3 text-[0.8125rem] text-ink2 transition-[color] duration-200 hover:text-ink"
          >
            {sound ? <Volume2 className="size-4" aria-hidden="true" /> : <VolumeX className="size-4" aria-hidden="true" />}
            Page sound {sound ? "on" : "off"}
          </button>
          <button
            ref={closeButton}
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 items-center gap-2 bg-ink px-4 text-[0.8125rem] font-medium text-bg transition-[background-color] duration-200 hover:bg-[#c9a45c]"
          >
            <X className="size-4" aria-hidden="true" /> Close
          </button>
        </div>
      </div>

      <div
        className="relative w-full max-w-[1120px] touch-pan-y select-none [perspective:2200px]"
        style={{ height: spread ? "min(78svh, 760px)" : "min(74svh, 720px)" }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        <div aria-live="polite" className="sr-only">
          {showing}
        </div>
        {spread ? (
          <div className="relative grid h-full grid-cols-2 shadow-[0_30px_80px_rgba(0,0,0,0.55)]">
            <div className="h-full border-r border-[#2a241c]/20">{page(leftIndex, "left")}</div>
            <div className="h-full">{page(rightIndex, "right")}</div>
            {flip ? (
              <div
                key={`${flip.from}-${flip.to}`}
                aria-hidden="true"
                className={`absolute inset-y-0 w-1/2 [transform-style:preserve-3d] ${
                  flip.dir > 0 ? "right-0 origin-left [animation:leaf-forward_650ms_cubic-bezier(0.22,1,0.36,1)_forwards]" : "left-0 origin-right [animation:leaf-back_650ms_cubic-bezier(0.22,1,0.36,1)_forwards]"
                }`}
              >
                <div className="absolute inset-0 [backface-visibility:hidden]">
                  {flip.dir > 0 ? page(flip.from + 1, "right") : page(flip.from, "left")}
                </div>
                <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  {flip.dir > 0 ? page(flip.to, "left") : page(flip.to + 1, "right")}
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="relative h-full shadow-[0_30px_80px_rgba(0,0,0,0.55)]">
            <div className="h-full">{page(singleIndex, "right")}</div>
            {flip ? (
              <div
                key={`${flip.from}-${flip.to}`}
                aria-hidden="true"
                className={`absolute inset-0 origin-left [backface-visibility:hidden] ${
                  flip.dir > 0 ? "[animation:leaf-forward_650ms_cubic-bezier(0.22,1,0.36,1)_forwards]" : "[animation:leaf-in_650ms_cubic-bezier(0.22,1,0.36,1)_forwards]"
                }`}
              >
                {flip.dir > 0 ? page(flip.from, "right") : page(flip.to, "right")}
              </div>
            ) : null}
          </div>
        )}
      </div>

      <div className="mt-4 flex w-full max-w-[1120px] items-center justify-between gap-3 text-ink">
        <button
          type="button"
          onClick={previous}
          disabled={view === 0}
          className="inline-flex min-h-11 items-center gap-2 px-3 text-sm transition-[color,opacity] duration-200 hover:text-[#c9a45c] disabled:opacity-35"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Previous
        </button>
        <p className="font-mono text-[0.8125rem] tabular-nums text-ink2">{showing}</p>
        <button
          type="button"
          onClick={next}
          disabled={view >= lastView}
          className="inline-flex min-h-11 items-center gap-2 px-3 text-sm transition-[color,opacity] duration-200 hover:text-[#c9a45c] disabled:opacity-35"
        >
          Next <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>,
    document.body,
  );
}
