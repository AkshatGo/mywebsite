"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";

import { roomIntro } from "@/data/room";
import { useTrackProgress } from "@/hooks/useTrackProgress";
import { cn } from "@/lib/cn";

const ReadingRoomScene = dynamic(() => import("@/three/room/ReadingRoomScene"), { ssr: false });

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

/**
 * The opening screen: the reading room in morning light, with an index card
 * that says who this is. Scrolling brings the camera from the door down onto
 * the desk, where the case files section takes over. Phones and browsers
 * without WebGL see two photographs of the same room instead.
 */
export function RoomHero() {
  const track = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const [progress, setProgress] = useState(0);
  const [use3D, setUse3D] = useState(false);
  const [ready, setReady] = useState(false);
  const frame = useRef<number | null>(null);

  const onProgress = useCallback((value: number) => {
    if (frame.current !== null) return;
    frame.current = window.requestAnimationFrame(() => {
      frame.current = null;
      setProgress(value);
    });
  }, []);
  const progressRef = useTrackProgress(track, onProgress);

  useEffect(() => {
    if (!window.matchMedia("(min-width: 768px)").matches || !supportsWebGL()) return;
    const start = () => setUse3D(true);
    if (typeof window.requestIdleCallback === "function") {
      const handle = window.requestIdleCallback(start, { timeout: 1200 });
      return () => window.cancelIdleCallback(handle);
    }
    const handle = window.setTimeout(start, 250);
    return () => window.clearTimeout(handle);
  }, []);

  const cardOpacity = Math.max(0, 1 - progress / 0.4);
  const deskStill = Math.max(0, Math.min(1, (progress - 0.35) / 0.45));

  return (
    <div ref={track} className="relative h-[220svh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-bg">
        {/* photographs of the room: shown on phones, without WebGL, and until the 3D room is ready */}
        <div
          aria-hidden="true"
          className={cn("absolute inset-0 transition-opacity duration-700", use3D && ready ? "opacity-0" : "opacity-100")}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- stills rendered from the 3D room */}
          <img src="/room/room.webp" alt="" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
          {/* eslint-disable-next-line @next/next/no-img-element -- stills rendered from the 3D room */}
          <img
            src="/room/desk.webp"
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ opacity: deskStill, transform: `scale(${1.08 - deskStill * 0.08})` }}
          />
        </div>

        {use3D && (
          <div className={cn("absolute inset-0 transition-opacity duration-1000", ready ? "opacity-100" : "opacity-0")}>
            <SceneBoundary onFail={() => setUse3D(false)}>
              <ReadingRoomScene progress={progressRef} reduceMotion={reduceMotion} onReady={() => setReady(true)} />
            </SceneBoundary>
          </div>
        )}

        {/* the index card */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 top-0 flex items-end pb-[max(2rem,6svh)] sm:items-center sm:pb-0"
          style={{ opacity: cardOpacity, visibility: cardOpacity === 0 ? "hidden" : "visible" }}
        >
          <div className="container-page">
            <div className="hero-card pointer-events-auto max-w-[36rem] -rotate-[0.8deg] px-7 py-7 sm:px-10 sm:py-9">
              <h1 className="text-[clamp(2.8rem,7vw,5.2rem)] font-semibold leading-[0.95] text-ink">{roomIntro.name}</h1>
              <p className="mt-5 text-[clamp(1.125rem,1.6vw,1.3rem)] leading-snug text-ink">{roomIntro.line}</p>
              <p className="mt-3 text-[1rem] leading-relaxed text-ink2">{roomIntro.detail}</p>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a href="#desk" className="btn btn-solid">
                  {roomIntro.primary}
                </a>
                <Link href="/quick-index" className="ink-link">
                  {roomIntro.secondary}
                </Link>
              </div>
            </div>
            <p className="mt-6 hidden font-mono text-[0.875rem] text-ink2 sm:block">{roomIntro.scrollHint}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
