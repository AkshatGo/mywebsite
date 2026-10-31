# Architecture

## 1. Repository audit (Phase 0)

**Initial state:** a single-commit static starter (`index.html`, `style.css`,
`README.md`) created minutes before this build. No framework, no routing, no data
layer, no build step.

**Decision:** the static starter is superseded by the Next.js application. It is
preserved unmodified in `archive/static-starter/` rather than deleted, so nothing
authored earlier is lost. It is excluded from `tsconfig` and ESLint.

**Weaknesses of the starting point:** no content model, no routes, no design tokens,
no responsive strategy, no accessibility baseline, hardcoded copy in markup.

## 2. Runtime shape

```
Browser
  └── Next.js App Router (RSC-first)
        ├── Server Components: layout, page shells, data rendering, metadata
        ├── Client islands: nav state, labs interaction, 3D canvas,
        │                   ability card, terminal, contact form, scroll motion
        └── Route Handlers: POST /api/contact (validation, spam guard, delivery)
```

Default is a Server Component. `"use client"` is pushed to the leaves that need
state, effects or browser APIs. The 3D canvas is a separate dynamic import so it
never enters the first-load bundle for `/work/*`, `/research` or `/about`.

## 3. Directory map

```
src/
├── app/
│   ├── layout.tsx            Root shell, fonts, metadata, grain overlay
│   ├── page.tsx              Home (composes sections)
│   ├── globals.css           Tailwind entry + tokens + base + utilities
│   ├── work/page.tsx         Project index
│   ├── work/[slug]/page.tsx  Case study (generateStaticParams)
│   ├── research/page.tsx     Research observatory
│   ├── about/page.tsx        Long-form about + timeline
│   ├── contact/page.tsx      Contact destination
│   ├── api/contact/route.ts  Contact handler
│   ├── not-found.tsx
│   ├── sitemap.ts / robots.ts
│   └── opengraph-image.tsx   Generated OG card
├── components/
│   ├── ui/                   Section, Hairline, TechTag, Button, Field, Reveal
│   ├── navigation/           FloatingNav
│   ├── hero/                 Hero, HeroFallback, ScrollCue
│   ├── laboratories/         LaboratoryGrid, LabDoor
│   ├── projects/             ProjectCard, ProjectMeta, CaseStudy blocks
│   ├── research/             ResearchList, ResearchEntry
│   ├── timeline/             Timeline
│   ├── ability-card/         AbilityCard
│   ├── terminal/             Terminal
│   ├── contact/              ContactSection, ContactForm
│   └── layout/               Footer, Grain, PageHeader
├── features/                 Cross-section compositions (home sections)
├── hooks/                    useReducedMotion, useInView, usePointerTilt, usePrefersDarkCanvas
├── lib/                      cn(), validation, site config, motion helpers
├── three/                    Scene, ParticleField, WireStructure, materials
├── data/                     site.ts, projects.ts, research.ts, timeline.ts,
│                             capabilities.ts, laboratories.ts
├── styles/                   tokens.css, prose.css
└── types/                    content.ts
```

## 4. Content model

All copy is typed and stored in `src/data/`. Components receive props; they never
inline marketing text.

```ts
type ContentStatus = "verified" | "placeholder";

interface Project {
  slug: string; index: string; title: string; category: string;
  discipline: DisciplineId; summary: string; year: string | null;
  tech: string[]; links: { github?: string; demo?: string };
  contentStatus: ContentStatus;
  caseStudy: {
    problem: string | null; motivation: string | null;
    researchGap: string | null; architecture: string | null;
    methodology: string | null; implementation: string | null;
    results: string | null; limitations: string | null;
    future: string | null;
  };
}
```

`null` means "not verified yet" and renders as a labelled placeholder block — never
as invented prose. Adding real content is a data-file edit, not a component change.

## 5. Styling strategy

- Tailwind v4 with `@theme` mapping our tokens to utility names.
- CSS custom properties are the source of truth (`src/styles/tokens.css`).
- Custom CSS only for: grain texture, editorial type rhythm, timeline rules,
  terminal, 3D overlay composition, and reduced-motion overrides.
- No CSS-in-JS. No per-page stylesheets beyond the two shared files.

## 6. Motion strategy

| Need | Tool |
| --- | --- |
| Hover/focus, hairline reveals | CSS |
| Mount/unmount, card flip, small state changes | Motion |
| Scroll-linked pinning, staggered section entrances | GSAP + ScrollTrigger |
| Hero particle drift, camera parallax | R3F render loop |

Global guard: `useReducedMotion()` short-circuits GSAP timelines and R3F motion.
CSS guard: `@media (prefers-reduced-motion: reduce)` disables transforms/transitions.

## 7. Performance budget

| Budget | Target |
| --- | --- |
| First-load JS (home, excl. 3D chunk) | ≤ 150 kB gzip |
| 3D chunk | lazy, loaded after idle/intersection |
| LCP | < 2.5 s |
| CLS | < 0.1 |
| Fonts | 2 families + 1 mono, `display: swap`, subset latin |
| Images | AVIF/WebP, explicit dimensions, `next/image` |
| Canvas | DPR ≤ 1.75, paused when off-screen/hidden, particle cap by viewport |

## 8. Accessibility strategy

- Landmarks: `header`/`nav`, `main`, `footer`; skip link first in DOM.
- One `h1` per route; no heading-level skips.
- Focus ring from `--focus`, never `outline: none` without replacement.
- Canvas layers `aria-hidden="true"` with adjacent text equivalents.
- Ability card flip is a real `<button>` with `aria-pressed` + visible hint.
- Terminal output is `aria-live="polite"`; input labelled.
- Contact errors linked with `aria-describedby` and `aria-invalid`.

## 9. Contact pipeline

```
Client form → POST /api/contact
  → schema validation (shared, server-authoritative)
  → honeypot + minimum-fill-time check
  → in-memory rate limit per IP (best-effort)
  → provider: Resend (RESEND_API_KEY) | Supabase (SUPABASE_URL + SERVICE_ROLE_KEY)
  → else: respond 501 `delivery: "unconfigured"`
UI then reveals a mailto fallback prefilled with the message.
```

No provider keys are read on the client. `.env.example` documents every variable.

## 10. Deployment

Vercel, single Node runtime for the API route. Static routes are prerendered;
case studies are generated from the project data at build time. Deployment detail
lives in `docs/deployment.md` (Phase 6).

## 11. Known risks

| Risk | Mitigation |
| --- | --- |
| 3D hurting LCP/CLS | Fixed-aspect canvas slot, poster fallback, lazy import |
| Tailwind v4 token drift | Tokens in CSS, mirrored once in `@theme` |
| Placeholder content shipping as real | `contentStatus` gate + visible badge + inventory doc |
| Provider not configured on deploy | Documented `mailto:` fallback, no silent success |
| GSAP + RSC mismatch | All GSAP usage inside client components with refs |
