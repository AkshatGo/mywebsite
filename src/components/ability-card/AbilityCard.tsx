"use client";

import { useRef, useState } from "react";
import { GitBranch, RotateCcw } from "lucide-react";
import { useReducedMotion } from "motion/react";

import { capabilityGroups, interests } from "@/data/capabilities";
import { site } from "@/lib/site";
import { cn } from "@/lib/cn";

/**
 * Identity card: front = who, back = what.
 *
 * - Flip is driven by a real button with `aria-pressed`.
 * - Pointer tilt is mouse-only and purely cosmetic.
 * - The hidden face is `inert`, so tab order never enters it.
 */
export function AbilityCard() {
  const [flipped, setFlipped] = useState(false);
  const reduceMotion = useReducedMotion() ?? false;
  const tiltRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || reduceMotion) return;

    const element = tiltRef.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    element.style.setProperty("--tilt-x", `${(-y * 7).toFixed(2)}deg`);
    element.style.setProperty("--tilt-y", `${(x * 9).toFixed(2)}deg`);
  };

  const resetTilt = () => {
    const element = tiltRef.current;
    if (!element) return;
    element.style.setProperty("--tilt-x", "0deg");
    element.style.setProperty("--tilt-y", "0deg");
  };

  return (
    <div className="mt-12 grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <div
          className="flip-scene"
          onPointerMove={handlePointerMove}
          onPointerLeave={resetTilt}
        >
          <div ref={tiltRef} className="flip-tilt">
            <div className="flip-stack border border-line" data-flipped={flipped}>
              {/* Front */}
              <div
                className="flip-face flex flex-col justify-between bg-raised p-6 sm:p-9"
                inert={flipped}
                aria-hidden={flipped}
              >
                <div className="flex items-start justify-between gap-4">
                  <p className="mono-label">Identity — 2026</p>
                  <span className="grid size-9 place-items-center border border-linestrong font-mono text-[11px] text-ink">
                    AG
                  </span>
                </div>

                <div className="my-10 sm:my-14">
                  <p className="mono-label text-ink2">{site.positioning}</p>
                  <p className="display mt-3 text-[clamp(1.9rem,4vw,3rem)] leading-none text-ink">
                    Akshat Godika
                  </p>
                  <p className="mt-4 max-w-[42ch] text-sm leading-relaxed text-ink2">
                    {site.tagline}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 border-t border-line pt-5">
                  {capabilityGroups[0]?.items.map((item) => (
                    <span
                      key={item}
                      className="border border-line px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink3"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Back */}
              <div
                className="flip-face flip-face--back flex flex-col justify-between bg-surface p-6 sm:p-9"
                inert={!flipped}
                aria-hidden={!flipped}
              >
                <div className="flex items-start justify-between gap-4">
                  <p className="mono-label">Capabilities</p>
                  <p className="mono-label">02 / 02</p>
                </div>

                <dl className="my-8 grid gap-6 sm:grid-cols-2">
                  {capabilityGroups.map((group) => (
                    <div key={group.label}>
                      <dt className="mono-label text-ink3">{group.label}</dt>
                      <dd className="mt-2">
                        {group.items.length > 0 ? (
                          <ul className="space-y-1.5">
                            {group.items.map((item) => (
                              <li
                                key={item}
                                className="flex items-baseline gap-2 text-sm text-ink2"
                              >
                                <span
                                  aria-hidden="true"
                                  className="size-1 shrink-0 translate-y-[-2px] bg-ink3"
                                />
                                {item}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.1em] text-ink3">
                            Awaiting verified stack
                          </p>
                        )}
                      </dd>
                    </div>
                  ))}

                  <div>
                    <dt className="mono-label text-ink3">Interests</dt>
                    <dd className="mt-2 space-y-1.5">
                      {interests.map((interest) => (
                        <p key={interest} className="text-sm text-ink2">
                          {interest}
                        </p>
                      ))}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
                  <a
                    href={site.links.github}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink2 transition-colors hover:text-ink"
                  >
                    <GitBranch aria-hidden="true" className="size-3.5" />
                    github.com/AkshatGo
                  </a>
                  <span className="mono-label">No phone, no address</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setFlipped((value) => !value)}
            aria-pressed={flipped}
            className={cn("btn", flipped && "btn-solid")}
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            {flipped ? "Show front" : "Flip card"}
          </button>
          <p className="mono-label">Click or press to flip</p>
        </div>
      </div>

      <aside className="lg:col-span-4 lg:col-start-9">
        <div className="flex h-full flex-col justify-between gap-8 border border-line p-6">
          <div>
            <p className="mono-label">Reading the card</p>
            <p className="mt-3 text-sm leading-relaxed text-ink2">
              The front carries the identity; the back carries the capability
              list. Anything unverified stays visibly empty rather than being
              filled in.
            </p>
          </div>

          <div className="border-t border-line pt-5">
            <p className="mono-label">Tooling</p>
            <p className="mt-2 font-mono text-[10px] uppercase leading-relaxed tracking-[0.1em] text-ink3">
              Awaiting verified stack
            </p>
          </div>

          <div className="border-t border-line pt-5">
            <p className="mono-label">Interaction</p>
            <p className="mt-2 font-mono text-[10px] uppercase leading-relaxed tracking-[0.1em] text-ink3">
              Flip · keyboard · pointer tilt
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
