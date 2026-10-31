# AKSHAT GODIKA / DIGITAL WORKSPACE

Personal portfolio of Akshat Godika — software engineering, AI/ML, research and
embedded systems. Built as a warm-monochrome, editorial, interactive folio.

> Status: **Phases 0–5 complete** — personal portfolio fully built.
> See `PROJECT_PLAN.md` for the phase status board and Phase 6 (audit & deployment) remaining.

## Documentation

| File | Purpose |
| --- | --- |
| `AGENTS.md` | Permanent engineering rules for this repository |
| `PROJECT_PLAN.md` | Master specification, phases, acceptance criteria |
| `DESIGN_SYSTEM.md` | Colour, type, spacing, motion, component contracts |
| `docs/architecture.md` | Runtime shape, directory map, data model, budgets |
| `docs/content-inventory.md` | Verified facts and every missing content item |

## Stack

Next.js 16 (App Router) · TypeScript (strict) · Tailwind CSS v4 · GSAP ·
Motion for React · Three.js / React Three Fiber · Lucide · Vercel.

## Local development

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run lint
npm run build
```

## Repository layout

```
src/app          routes and route handlers
src/components   section UI (navigation, hero, labs, projects, …)
src/data         typed content — the single source of truth for copy
src/three        3D scene modules (lazy loaded)
src/lib          utilities, validation, site config
src/types        content types
docs             architecture, content inventory, testing, deployment
archive          superseded static starter (reference only)
```

## Content policy

Nothing on this site is invented. Missing facts render as labelled
`DOCUMENTATION PENDING` placeholders until the owner supplies verified data.
