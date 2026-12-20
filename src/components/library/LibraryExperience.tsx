"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";

import { BookReader } from "@/components/book/BookReader";
import { FloatingBook } from "@/components/book/FloatingBook";
import { caseBooks } from "@/data/dossiers";
import { exhibits } from "@/data/exhibits";
import { AISLE_END, ENTRANCE_END, HALL_END, exhibitStop, shelfStop, shelves } from "@/data/library";
import { scrollTrackTo, useTrackProgress } from "@/hooks/useTrackProgress";
import { cn } from "@/lib/cn";

import { LibraryFallback } from "./LibraryFallback";
import { DeskPanel, EnteredBar, EntrancePanel, ExhibitPanel, ShelfPanel } from "./LibraryPanels";

const LibraryScene = dynamic(() => import("@/three/library/LibraryScene"), { ssr: false });

class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch() {
    this.props.onFail();
  }

  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

const SHELF_SPAN = (AISLE_END - ENTRANCE_END) / shelves.length;
const EXHIBIT_SPAN = (HALL_END - AISLE_END) / exhibits.length;

function activeShelfAt(progress: number): number | null {
  for (let index = 0; index < shelves.length; index += 1) {
    if (Math.abs(progress - shelfStop(index)) < SHELF_SPAN * 0.36) return index;
  }
  return null;
}

function activeExhibitAt(progress: number): number | null {
  for (let index = 0; index < exhibits.length; index += 1) {
    if (Math.abs(progress - exhibitStop(index, exhibits.length)) < EXHIBIT_SPAN * 0.5) return index;
  }
  return null;
}

/**
 * The library home page: one tall scroll track with a pinned viewport.
 * Scrolling walks the aisle, through the exhibition hall, to the desk.
 * Entering a shelf stops the walk; its book turns in the corner and opens
 * into case-file pages. Desktop with WebGL gets the 3D room; phones and
 * browsers without WebGL get the layered 2.5D aisle. Panels are shared.
 */
export function LibraryExperience() {
  const track = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const [progress, setProgress] = useState(0);
  const [use3D, setUse3D] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [entered, setEntered] = useState<number | null>(null);
  const [reading, setReading] = useState(false);
  const focus = useRef(-1);
  const bookButton = useRef<HTMLButtonElement>(null);
  const enterButtons = useRef<Map<number, HTMLButtonElement>>(new Map());

  const frame = useRef<number | null>(null);
  const onProgress = useCallback((value: number) => {
    if (frame.current !== null) return;
    frame.current = window.requestAnimationFrame(() => {
      frame.current = null;
      setProgress(value);
    });
  }, []);
  const progressRef = useTrackProgress(track, onProgress);

  // Decide after first paint, so the 2.5D aisle is on screen at once and the
  // 3D room loads behind it.
  useEffect(() => {
    if (!window.matchMedia("(min-width: 768px)").matches || !supportsWebGL()) return;
    const start = () => setUse3D(true);
    if (typeof window.requestIdleCallback === "function") {
      const handle = window.requestIdleCallback(start, { timeout: 1500 });
      return () => window.cancelIdleCallback(handle);
    }
    const handle = window.setTimeout(start, 300);
    return () => window.clearTimeout(handle);
  }, []);

  // Inside a shelf the walk pauses: the page holds its scroll position.
  // (Hiding overflow instead would unpin the sticky viewport.)
  useEffect(() => {
    focus.current = entered ?? -1;
    if (entered === null) return;
    const held = window.scrollY;
    const hold = () => {
      if (window.scrollY !== held) window.scrollTo(0, held);
    };
    // Pages inside the open book still scroll.
    const block = (event: Event) => {
      if ((event.target as HTMLElement | null)?.closest('[role="dialog"]')) return;
      event.preventDefault();
    };
    const keys = (event: KeyboardEvent) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) {
        const target = event.target as HTMLElement | null;
        if (!target?.closest("button, a, input, textarea")) event.preventDefault();
      }
    };
    window.addEventListener("scroll", hold);
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("scroll", hold);
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
      window.removeEventListener("keydown", keys);
    };
  }, [entered]);

  const leave = useCallback(() => {
    const index = entered;
    setReading(false);
    setEntered(null);
    if (index !== null) window.setTimeout(() => enterButtons.current.get(index)?.focus(), 50);
  }, [entered]);

  useEffect(() => {
    if (entered === null || reading) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") leave();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [entered, leave, reading]);

  const goTo = useCallback(
    (value: number) => {
      if (track.current) scrollTrackTo(track.current, value, !reduceMotion);
    },
    [reduceMotion],
  );

  const shelfIndex = activeShelfAt(progress);
  const exhibitIndex = progress > AISLE_END && progress < HALL_END ? activeExhibitAt(progress) : null;
  const showEntrance = progress < ENTRANCE_END * 0.75 && entered === null;
  const showDesk = progress > HALL_END + (1 - HALL_END) * 0.4;
  const showScene = use3D && sceneReady;
  const enteredShelf = entered === null ? null : (shelves[entered] ?? null);
  const book = enteredShelf ? caseBooks[enteredShelf.id] : undefined;

  return (
    <div ref={track} className="relative h-[1000vh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-bg">
        <LibraryFallback progress={progress} hidden={showScene} focus={entered} />

        {use3D ? (
          <div
            className={cn(
              "absolute inset-0 transition-opacity duration-700 ease-out",
              showScene ? "opacity-100" : "opacity-0",
            )}
          >
            <SceneBoundary onFail={() => setUse3D(false)}>
              <LibraryScene
                progress={progressRef}
                focus={focus}
                reduceMotion={reduceMotion}
                onReady={() => setSceneReady(true)}
              />
            </SceneBoundary>
          </div>
        ) : null}

        <EntrancePanel visible={showEntrance} onExplore={() => goTo(shelfStop(0))} />
        {shelves.map((item, index) => (
          <ShelfPanel
            key={item.id}
            shelf={item}
            visible={shelfIndex === index && entered === null}
            onEnter={() => setEntered(index)}
            buttonRef={(element) => {
              if (element) enterButtons.current.set(index, element);
              else enterButtons.current.delete(index);
            }}
          />
        ))}
        {exhibits.map((exhibit, index) => (
          <ExhibitPanel key={exhibit.id} exhibit={exhibit} visible={exhibitIndex === index} />
        ))}
        <DeskPanel visible={showDesk} />

        <EnteredBar shelf={enteredShelf} onLeave={leave} />
      </div>

      {enteredShelf ? (
        <FloatingBook
          ref={bookButton}
          title={enteredShelf.name}
          color={enteredShelf.books[0]?.color ?? "#24324a"}
          visible={!reading}
          onOpen={() => setReading(true)}
        />
      ) : null}

      {reading && book ? (
        <BookReader
          book={book}
          onClose={() => {
            setReading(false);
            window.setTimeout(() => bookButton.current?.focus(), 50);
          }}
        />
      ) : null}
    </div>
  );
}
