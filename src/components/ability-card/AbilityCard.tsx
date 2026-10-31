import { GitBranch } from "lucide-react";
import { capabilityGroups } from "@/data/capabilities";
import { site } from "@/lib/site";

/**
 * Phase 1 foundation: a composed identity card.
 * Phase 4 adds the flip, pointer tilt and keyboard toggle.
 */
export function AbilityCard() {
  return (
    <div className="relative mt-12">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden border border-line bg-raised">
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(120% 90% at 100% 0%, rgba(233,229,218,0.08), transparent 60%)",
              }}
            />

            <div className="relative p-6 sm:p-9">
              <div className="flex items-start justify-between gap-4">
                <p className="mono-label">Identity — 2026</p>
                <span className="grid size-9 place-items-center border border-linestrong font-mono text-[11px] text-ink">
                  AG
                </span>
              </div>

              <div className="mt-16 sm:mt-24">
                <p className="mono-label text-ink2">{site.positioning}</p>
                <p className="display mt-3 text-[clamp(2.2rem,5vw,3.4rem)] leading-none text-ink">
                  Akshat Godika
                </p>
                <p className="mt-4 max-w-[42ch] text-sm leading-relaxed text-ink2">
                  {site.tagline}
                </p>
              </div>

              <div className="mt-10 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-5">
                <div className="flex flex-wrap gap-1.5">
                  {capabilityGroups[0]?.items.map((item) => (
                    <span
                      key={item}
                      className="mono-label border border-line px-2 py-1 text-ink3"
                    >
                      {item}
                    </span>
                  ))}
                </div>
                <a
                  href={site.links.github}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink2 transition-colors hover:text-ink"
                >
                  <GitBranch aria-hidden="true" className="size-3.5" />
                  AkshatGo
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="flex h-full flex-col justify-between gap-8 border border-line p-6 sm:p-8">
            <div>
              <p className="mono-label">Capabilities</p>
              <dl className="mt-6 space-y-6">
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
                        <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink3">
                          Awaiting verified stack
                        </p>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <p className="mono-label border-t border-line pt-4">
              Identity card — available at briefings
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
