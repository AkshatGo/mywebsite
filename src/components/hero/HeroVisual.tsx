"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";

import { cn } from "@/lib/cn";

const HeroScene = dynamic(() => import("@/three/HeroScene"), { ssr: false });

interface BoundaryProps {
  children: ReactNode;
}

interface BoundaryState {
  failed: boolean;
}

/** Keeps a WebGL/runtime failure from taking the hero (or the page) down. */
class SceneBoundary extends Component<BoundaryProps, BoundaryState> {
  override state: BoundaryState = { failed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true };
  }

  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Hero visual layer.
 *
 * 1. The CSS ring composition renders on the server and is always readable.
 * 2. The WebGL scene is imported on idle, then fades the rings out once it has
 *    painted its first frame.
 * 3. If WebGL is missing or the scene throws, the rings simply remain.
 */
export function HeroVisual() {
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Phones get the static ring composition: it is the same identity at a
    // fraction of the cost, and it keeps text contrast intact on small screens.
    if (!window.matchMedia("(min-width: 640px)").matches) return;

    const start = () => setMounted(true);

    if (typeof window.requestIdleCallback === "function") {
      const handle = window.requestIdleCallback(start, { timeout: 2000 });
      return () => window.cancelIdleCallback(handle);
    }

    const handle = window.setTimeout(start, 1200);
    return () => window.clearTimeout(handle);
  }, []);

  return (
    <div className="absolute inset-0">
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-700",
          ready ? "opacity-0" : "opacity-100",
        )}
      >
        <div className="absolute -right-[22%] top-1/2 aspect-square w-[78vw] max-w-[860px] -translate-y-1/2 opacity-25 sm:-right-[12%] sm:opacity-60">
          <div className="ring inset-0" />
          <div className="ring inset-[11%]" />
          <div className="ring inset-[24%]" />
          <div className="ring inset-[37%]" />
          <div className="absolute inset-0 motion-safe:animate-[orbit_120s_linear_infinite]">
            <span className="absolute left-1/2 top-0 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink/70" />
          </div>
          <div className="absolute inset-[24%] motion-safe:animate-[orbit_80s_linear_infinite_reverse]">
            <span className="absolute left-0 top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink/40" />
          </div>
        </div>
      </div>

      {mounted && (
        <SceneBoundary>
          <HeroScene onReady={() => setReady(true)} />
        </SceneBoundary>
      )}
    </div>
  );
}
