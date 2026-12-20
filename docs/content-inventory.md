# Content Inventory

Everything the site needs to be *true* rather than *plausible*. Items marked
**MISSING** currently render as `DOCUMENTATION PENDING` placeholders in the UI.

## Verified facts in use

| Item | Value | Source |
| --- | --- | --- |
| Name | Akshat Godika | Provided in brief |
| Wordmark | AKSHAT GODIKA / DIGITAL WORKSPACE | Provided in brief |
| Core message | "Building ideas into working systems." | Provided in brief |
| Positioning | Software engineer · AI/ML explorer · researcher · experimenter | Provided in brief |
| Hero description | "I'm an engineer and experimenter interested in software, intelligent systems, research and turning complex problems into working prototypes." | Provided in brief |
| Section label | FORM / LOGIC / EXPERIMENTATION | Provided in brief |
| Project list & categories | EmotiAI (AI/HCI), Solar Tracking (IoT/Embedded), PQC Benchmark (Research/Security), ML Experiments (AI/DS) | Provided in brief |

## MISSING — required before launch

| # | Item | Where it appears | Impact |
| --- | --- | --- | --- |
| 1 | Contact email address | Contact section, `mailto:`, footer | No working contact destination |
| 2 | GitHub profile URL | Nav/footer, project links | Project links stay disabled |
| 3 | LinkedIn / X / other social URLs | Footer, ability card back | — |
| 4 | Location / timezone | Footer, availability line | — |
| 5 | One-paragraph bio (3–5 sentences) | Introduction | Section shows placeholder |
| 6 | Education: institution, degree, years | Timeline, about | Timeline incomplete |
| 7 | Verified milestones/achievements with dates | Timeline | Timeline incomplete |
| 8 | Project repo URLs (4) | Case studies, work index | GitHub buttons disabled |
| 9 | Live demo URLs, if any | Case studies | — |
| 10 | Project specifics: problem, architecture, methodology, results, limitations | Case studies | Case studies are outline-only |
| 11 | Any real metrics (accuracy, latency, cost) | Case study results | Must be supplied; never inferred |
| 12 | Publications / papers (title, venue, year, DOI) | Research observatory | Research list stays empty-labelled |
| 13 | CV/PDF, if it should be downloadable | Nav, about | — |
| 14 | Preferred contact form destination (Resend vs Supabase vs mailto) | `/api/contact` | Delivery stays unconfigured |
| 15 | Analytics preference (none / Plausible / Vercel) | Layout | Defaults to none |

## Placeholder policy

- `contentStatus: "placeholder"` on a project → card shows `DOCUMENTATION PENDING`.
- `null` case-study fields → rendered as a bordered placeholder block that names the
  missing field, e.g. *"Results — awaiting verified numbers."*
- No lorem ipsum, no invented performance numbers, no invented dates.
- Filling a placeholder = editing `src/data/*.ts` and flipping `contentStatus`.

## Assets

| Asset | Status | Notes |
| --- | --- | --- |
| Portrait / avatar | MISSING | Ability card uses a generated geometric mark instead |
| Project screenshots | MISSING | Cards use procedural type compositions |
| Architecture diagrams | Generated | Authored as SVG/CSS from case-study text |
| OG image | Generated at build | `app/opengraph-image.tsx` |
| Favicon | Generated | `icon.svg` monogram |

## Library (December 2026)

| Item | Where | Status |
|---|---|---|
| First contact for each skill (8 exhibits, 15 skills) | `src/data/exhibits.ts`, `src/data/dossiers.ts` | Pending — shown as "Not yet recorded" |
| Contact email and LinkedIn URL | `src/lib/site.ts` | Pending |

## December 2026 (reading room)

- [ ] Email address (shown as "not published yet" on the letter)
- [ ] LinkedIn URL (same)
- [ ] "First learned" line for each skill in the card catalogue
- [ ] Workbench demo: the old address is gone; add the new one to `projects.ts` when it exists
