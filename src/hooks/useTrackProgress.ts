"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Scroll progress (0 to 1) through a tall track element, kept in a ref so a
 * render loop can read it every frame without re-rendering React.
 * `onChange` fires on scroll with the new value, for coarse UI state.
 */
export function useTrackProgress(
  track: RefObject<HTMLElement | null>,
  onChange?: (progress: number) => void,
) {
  const progress = useRef(0);
  const callback = useRef(onChange);

  useEffect(() => {
    callback.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const measure = () => {
      const element = track.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const distance = element.offsetHeight - window.innerHeight;
      const value = distance > 0 ? Math.min(1, Math.max(0, -rect.top / distance)) : 0;
      progress.current = value;
      callback.current?.(value);
    };

    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [track]);

  return progress;
}

/** Scroll the window so the track sits at a given progress. */
export function scrollTrackTo(track: HTMLElement, value: number, smooth: boolean) {
  const distance = track.offsetHeight - window.innerHeight;
  const top = track.getBoundingClientRect().top + window.scrollY + distance * value;
  window.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
}
