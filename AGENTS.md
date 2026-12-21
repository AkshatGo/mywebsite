# AGENTS.md — Permanent Engineering Instructions

This file governs every future change to this repository. Read it before editing code.

## Project

Akshat Godika's personal portfolio — a static-first Next.js application that presents
software engineering, AI/ML, research and embedded-systems work as an engineer's
digital laboratory.

The site is **content-driven**: all copy lives in `src/data/`, never inline in components.

## Core principles

1. Preserve the approved design direction (the bright reading room and its case files).
2. Preserve existing working functionality. Justify every removal in the commit message.
3. Never invent personal information, project results, metrics or achievements.
4. Use labelled placeholders (`ContentStatus = "placeholder"`) until verified data exists.
5. Prioritise functional implementation over visual gimmicks.
6. Keep every layout responsive; mobile is a designed state, not a shrunken desktop.
7. Keep code modular and typed. No `any`. Strict TypeScript.
8. Avoid unnecessary dependencies. Justify every addition.
9. Test before declaring completion: `npm run typecheck`, `npm run lint`, `npm run build`.
10. Document architectural decisions in `docs/`.

## Design rules

The site is a sunlit, oak-panelled study where every project is a case file
(see `docs/reading-room.md`). December 2026: the owner moved the direction from
dark monochrome to bright and light, then asked for it realistic and woody.

- Plaster `#F2EADC`, paper `#FDFAF3`, manila `#E4C789`, walnut desk `#5B3A22`,
  oak panelling and trim. Real wood textures (`assets/make_wood.py`), not flat colour.
- Ink is walnut-brown: `#2A1E15`, secondary `#57443A`, muted `#6C5949`.
- Stamp red `#B3302A` is only for rubber stamps (Unresolved) and pins.
- Newsreader for reading and display; Courier Prime only for what is typed on a
  case file (case numbers, dates, commit hashes, field labels).
- No all-caps tracked labels, no glass panels: interface pieces are paper, card,
  folder or brass label.
- Purposeful motion only: the camera move, a folder opening. No animation that obscures content.

## Engineering rules

- Next.js App Router, React Server Components by default; `"use client"` only when needed.
- Content/data in `src/data`, presentation in `src/components`, behaviour in `src/hooks`.
- No hardcoded secrets. Server-only values stay server-side.
- No dead buttons, no non-functional links.
- No fake testimonials, stats, GitHub activity or publications. Commit evidence comes from
  `scripts/evidence-snapshot.py` run against the real repositories.
- No unexplained suppression of errors or `@ts-ignore`.
- No giant monolithic components; split at natural boundaries.

## Animation rules

- CSS transitions for hover/focus and simple reveals.
- Motion for React for component presence/interaction.
- GSAP + ScrollTrigger for scroll-driven sequences only.
- Three.js / R3F only for the hero and selected visualisations.
- Always respect `prefers-reduced-motion`.
- Always provide a non-WebGL fallback and a mobile fallback.

## Quality gates

Before completing any phase:

- `npm run typecheck` — zero errors.
- `npm run lint` — zero errors.
- `npm run build` — succeeds.
- Routes render on desktop and mobile widths.
- Keyboard focus is visible and reachable.
- Git diff reviewed; content not fabricated.

Never claim a test passed unless it was actually executed in this session.

## Placeholder convention

Any unknown fact renders as a visible, styled placeholder — never as invented text.
Data files mark these with `contentStatus: "placeholder"` so the UI can label them
`DOCUMENTATION PENDING`. `docs/content-inventory.md` tracks every open item.
