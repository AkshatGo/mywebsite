"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * The only scroll-driven sequence on the site: the hero dissolves as the
 * introduction arrives. Anything more elaborate would compete with reading.
 *
 * Skipped entirely under `prefers-reduced-motion`.
 */
export function HeroScrollFX() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const context = gsap.context(() => {
      gsap.to("[data-hero-fade]", {
        yPercent: -12,
        opacity: 0.12,
        ease: "none",
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.5,
        },
      });
    });

    return () => context.revert();
  }, []);

  return null;
}
