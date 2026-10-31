# PROJECT PLAN — AKSHAT GODIKA / DIGITAL WORKSPACE

> **Role:** principal engineer, creative developer, UI/UX architect, 3D web graphics
> engineer and QA lead. Build a distinctive personal portfolio, not a template.
>
> **Positioning:** Software Engineering · AI/ML · Research & Experimentation ·
> IoT & Embedded Systems · Creative Technology.
>
> **Core message:** *Building ideas into working systems.*

This document is the contract for the build. `AGENTS.md` holds the permanent rules,
`DESIGN_SYSTEM.md` the visual contract, `docs/architecture.md` the technical design,
`docs/content-inventory.md` the open content questions.

---

## 1. Reference and originality

Primary inspiration: `https://therishithakor.com/` — portfolio-first storytelling,
immersive entry, distinctive section transitions.

We take **structure and pacing** (immersive hero → introduction → explorable
disciplines → work → research → identity → contact), not source code, assets,
branding or copy. All visual identity, copy and components are original.

## 2. Confirmed stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, React Server Components) |
| Language | TypeScript, `strict` + `noUncheckedIndexedAccess` |
| Styling | Tailwind CSS v4 + CSS custom properties / custom CSS |
| Scroll motion | GSAP + ScrollTrigger |
| Component motion | Motion for React (`motion`) |
| 3D | Three.js + React Three Fiber (no `drei` — hand-rolled primitives) |
| Icons | Lucide React |
| Backend | Route Handler + optional Resend/Supabase (env-gated) |
| Deploy | Vercel |

Deliberate exclusions: no component library, no `drei`, no animation framework
beyond the two above, no CMS, no client-side state library.

## 3. Site architecture

```
/                     Immersive home: hero → intro → labs → work → research → timeline → ability → contact
/work                 Index of all projects
/work/[slug]          Project case study (4 routes)
/research             Research observatory
/about                Long-form about + timeline (anchor target from home)
/contact              Contact destination (also on home)
```

Homepage sections, in order:

1. `FloatingNav` — minimal, floating, responsive.
2. `Hero` — procedural environment + wordmark.
3. `Introduction` — positioning, lede, three proof points.
4. `Laboratories` — four interactive discipline doors.
5. `SelectedWork` — featured projects.
6. `ResearchObservatory` — experiments/benchmarks.
7. `Timeline` — education and milestones.
8. `AbilityCard` — interactive identity card.
9. `Terminal` — command-based exploration (home, secondary).
10. `Contact` + `Footer`.

## 4. Phases and acceptance criteria

### Phase 0 — Audit & planning ✅

- Inspect repository, dependencies, routing, content, build status.
- Identify weaknesses, duplicates, missing functionality, perf risks.
- Create `AGENTS.md`, `PROJECT_PLAN.md`, `DESIGN_SYSTEM.md`,
  `docs/architecture.md`, `docs/content-inventory.md`.
- Produce phased checklist.

**Acceptance:** documents exist, plan approved, no application code destructively changed.

### Phase 1 — Design system + functional MVP

- Design tokens, typography, grain, hairlines.
- Floating navigation (desktop capsule + mobile sheet).
- Hero (CSS-only composition, no WebGL yet).
- Introduction, Laboratories (static), Selected work, Research, Timeline,
  Ability card foundation, Contact, Footer.
- Dynamic `/work/[slug]` case-study routes + `/work` index.
- Content fully data-driven from `src/data/`.

**Acceptance:** every nav item and internal link resolves; responsive at 360/768/1280;
`typecheck`, `lint`, `build` pass.

### Phase 2 — 3D engineering hero

- Procedural particle network + wireframe geometry in R3F.
- Cursor parallax, controlled drift, warm ivory/graphite materials.
- Lazy loaded, DPR capped, render paused off-screen, WebGL failure and
  reduced-motion fallbacks, static poster before hydration.

**Acceptance:** hero contributes no CLS, no blocking main-thread work, degrades
gracefully with JS/WebGL disabled.

### Phase 3 — Interactive laboratories & case studies

- Four discipline doors with expand/reveal and project counts.
- Filterable work index, discipline cross-links.
- Case-study layout: problem, motivation, architecture diagram, methodology,
  implementation, results, limitations, future work, links.

**Acceptance:** filter and door interactions keyboard-operable; no fabricated data.

### Phase 4 — Personal identity

- Timeline from structured data.
- Research observatory with methodology/limitations fields.
- Ability card: flip, tilt, keyboard toggle.
- Developer terminal: `help`, `about`, `projects`, `skills`, `research`,
  `contact`, `clear`; handles unknown/empty input; no shell execution.

**Acceptance:** all interactions work on touch and keyboard; terminal is additive,
never required for navigation.

### Phase 5 — Backend & functionality

- Contact form: client + server validation, loading/success/error states,
  honeypot + timing spam guard, rate limiting.
- Delivery through env-gated provider; `mailto:` fallback when unconfigured.
- SEO metadata, Open Graph image, sitemap, robots, JSON-LD.
- Privacy-respecting analytics (opt-in, no third-party cookies).

**Acceptance:** valid submission returns a real success state from the handler;
unconfigured deployment documents the fallback; no secrets in client bundles.

### Phase 6 — Audit, optimisation, deployment

- Route/link/button audit, a11y pass, responsive pass, console-error pass.
- Performance profiling, bundle review, font/image strategy.
- `docs/testing.md`, `docs/deployment.md`, final `README.md`.

**Acceptance:** production build succeeds; documented real test results; no
fabricated claims; deployment instructions verified.

---

## 5. Content rules

- Unknown facts render as styled `DOCUMENTATION PENDING` placeholders.
- No invented metrics, dates, publications, employers, awards or user numbers.
- Project case studies describe *approach* generically where specifics are unknown,
  and explicitly mark the gap.

## 6. Engineering rules (summary)

See `AGENTS.md` §Engineering rules. Non-negotiables: strict types, no dead controls,
no invented content, no secrets in the client, mobile parity, honest test reporting.

## 7. Status board

| Phase | State | Commit |
| --- | --- | --- |
| 0 Audit & planning | ✅ complete | `chore: phase 0` |
| 1 MVP | ✅ complete | `feat: phase 1` |
| 2 3D hero | ✅ complete | `feat: phase 2` |
| 3 Laboratories | ✅ complete | `feat: phase 3` |
| 4 Identity | ✅ complete | `feat: phase 4` |
| 5 Backend | ⏳ next | — |
| 5 Backend | ⏳ | — |
| 6 Audit & deploy | ⏳ | — |
