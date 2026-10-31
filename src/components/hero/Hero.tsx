import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site";
import { HeroScrollFX } from "./HeroScrollFX";
import { HeroVisual } from "./HeroVisual";

/**
 * Hero: typography first, procedural field second.
 *
 * The name is rendered statically (it is the LCP element); supporting copy
 * rises in with a short CSS stagger, and the whole block dissolves on scroll
 * via GSAP ScrollTrigger on capable devices.
 */
export function Hero() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden"
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="hero-rule-grid absolute inset-0" />

        <HeroVisual />

        {/* Keeps the left column's typography clear of the ring system. */}
        <div className="absolute inset-y-0 left-0 w-[58%] bg-gradient-to-r from-bg via-bg/85 to-transparent" />

        {/* Below lg the copy runs full width, so the lower band gets its own scrim. */}
        <div className="absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-bg via-bg/80 to-transparent lg:hidden" />

        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 78% 42%, rgba(233,229,218,0.07), transparent 55%)",
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-bg" />
      </div>

      <div
        data-hero-fade
        className="container-page relative flex min-h-[100svh] flex-col justify-between pb-6 pt-28 sm:pb-8 sm:pt-32"
      >
        <div
          className="rise flex items-center justify-between gap-4"
          style={{ animationDelay: "80ms" }}
        >
          <p className="mono-label">Digital workspace — 2026</p>
          <p className="mono-label hidden sm:block">{site.disciplineLine}</p>
        </div>

        <div className="py-14 sm:py-16">
          <div
            className="rise flex items-center gap-3"
            style={{ animationDelay: "120ms" }}
          >
            <span aria-hidden="true" className="h-px w-10 bg-linestrong" />
            <p className="mono-label text-ink2">Engineering the unseen</p>
          </div>

          <h1
            id="hero-title"
            className="display mt-5 text-[clamp(3.2rem,14vw,9rem)] uppercase text-ink sm:mt-6"
          >
            <span className="block">Akshat</span>
            <span className="block sm:pl-[13%]">Godika</span>
          </h1>

          <div className="mt-10 grid gap-8 border-t border-line pt-8 lg:grid-cols-12 lg:gap-6">
            <p
              className="rise display text-[clamp(1.5rem,3vw,2.25rem)] text-balance text-ink lg:col-span-6"
              style={{ animationDelay: "180ms" }}
            >
              {site.tagline}
            </p>

            <div
              className="rise lg:col-span-5 lg:col-start-8"
              style={{ animationDelay: "240ms" }}
            >
              <p className="prose-body text-ink2">{site.description}</p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="#work" className="btn btn-solid">
                  Selected work
                  <ArrowDown aria-hidden="true" className="size-3.5" />
                </Link>
                <Link href="#contact" className="btn">
                  Contact
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div
          className="rise flex items-center justify-between gap-4 border-t border-line pt-4"
          style={{ animationDelay: "300ms" }}
        >
          <p className="mono-label flex items-center gap-2">
            Scroll
            <ArrowDown
              aria-hidden="true"
              className="size-3.5 motion-safe:animate-bounce"
            />
          </p>
          <p className="mono-label hidden md:block">
            Software · AI/ML · Research · Embedded
          </p>
          <p className="mono-label">01 — 04</p>
        </div>
      </div>

      <HeroScrollFX />
    </section>
  );
}
