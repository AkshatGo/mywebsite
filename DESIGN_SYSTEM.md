# Design System — AKSHAT GODIKA / DIGITAL WORKSPACE

Warm monochrome, editorial, architectural. The page should read like a printed
engineering folio that happens to be interactive.

## 1. Foundations

### Colour

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#111110` | Page background (obsidian) |
| `--bg-raised` | `#191917` | Alternating sections, cards |
| `--surface` | `#20201D` | Elevated panels, inputs |
| `--ink` | `#E9E5DA` | Primary text (warm ivory) |
| `--ink-2` | `#A6A398` | Secondary text |
| `--ink-3` | `#77766F` | Muted text, metadata |
| `--line` | `rgba(235,231,220,0.15)` | Hairline borders |
| `--line-strong` | `rgba(235,231,220,0.32)` | Hover borders, rules |
| `--accent` | `#E9E5DA` | Primary action = ivory, not colour |
| `--focus` | `#F2C879` | Keyboard focus ring only |

Rules:

- No neon, no purple/blue gradients, no rainbow accents.
- Contrast is achieved with background layering, hairlines and type weight.
- A single warm highlight (`--focus`, muted amber) is permitted for focus states.
- Text on `--bg` must reach WCAG AA (4.5:1); `--ink-3` is for ≥ 14px metadata only.

### Typography

| Role | Family | Notes |
| --- | --- | --- |
| Display | Instrument Serif | Editorial headlines, tight leading, `-0.02em` |
| Body / UI | Inter | 15–18px, `1.6` line-height |
| Technical | JetBrains Mono | Labels, indices, coordinates, terminal, 11–13px, `0.08em` tracking |

Scale (fluid, `clamp`):

| Token | Size | Use |
| --- | --- | --- |
| `--text-display` | `clamp(2.75rem, 9vw, 8rem)` | Hero name |
| `--text-h1` | `clamp(2rem, 5vw, 3.75rem)` | Section titles |
| `--text-h2` | `clamp(1.5rem, 3vw, 2.25rem)` | Sub-sections, project titles |
| `--text-h3` | `1.125rem` | Card titles |
| `--text-body` | `1rem` | Prose |
| `--text-small` | `0.875rem` | Secondary |
| `--text-mono` | `0.75rem` | Technical labels |

Rules:

- Headings are sentence case except the hero wordmark (uppercase, tracked).
- Body text max width `62ch`.
- Mono labels are uppercase with `0.12em` letter spacing.

### Spacing & grid

- Base unit `4px`; scale `4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128 · 160`.
- Page gutters: `clamp(1.25rem, 5vw, 4rem)`.
- Content max width `1180px`; prose max width `68ch`.
- 12-column grid on desktop, 6 on tablet, 2 on mobile.
- Section rhythm: `clamp(5rem, 12vh, 10rem)` vertical padding.
- Hairline rules (`1px solid var(--line)`) separate major bands instead of boxes.

### Elevation

No drop-shadow stacks. Depth via:

1. Background value steps (`bg` → `bg-raised` → `surface`).
2. Hairline borders.
3. A very soft ambient shadow on floating elements only:
   `0 20px 60px -24px rgba(0,0,0,.8)`.

### Grain & texture

A single fixed SVG/`feTurbulence` noise overlay at 3–4% opacity, `pointer-events: none`,
disabled under `prefers-reduced-data` or on small viewports.

## 2. Motion

| Duration | Use |
| --- | --- |
| `120ms` | Hover / focus colour |
| `240ms` | Small transforms, card tilt |
| `480ms` | Section reveals |
| `900ms+` | Scroll storytelling (GSAP) |

Easing: `cubic-bezier(0.22, 1, 0.36, 1)` (expo-out) for reveals;
`cubic-bezier(0.4, 0, 0.2, 1)` for UI state.

Rules:

- Entrance animations never delay reading — content is visible without JS.
- One idea per transition. No bouncing, spinning or sequential novelty.
- `prefers-reduced-motion: reduce` → all transforms off, opacity-only fades.

## 3. Components

| Component | Contract |
| --- | --- |
| `FloatingNav` | Fixed, hairline capsule, brand + 4 anchors + availability dot. Collapses to a full-height sheet on mobile. |
| `Section` | Band with mono index (`01 / INTRODUCTION`), display title, optional lede. |
| `Hairline` | 1px rule; can animate width on scroll. |
| `TechTag` | Mono, uppercase, bordered pill; no fill. |
| `ProjectCard` | Index, title, category, one-line summary, tech row, arrow. Hover: border brightens, arrow translates 4px. |
| `LabDoor` | Four vertical slabs; hover expands, reveals description + project count. |
| `TimelineEntry` | Year in mono column, title + kind, description. |
| `AbilityCard` | Front identity / back capabilities; 3D flip, pointer tilt, keyboard toggle. |
| `Terminal` | Inline command line, transcript, `aria-live` output. |
| `Field` | Label, input/textarea, hint, error; 44px min target. |

## 4. Imagery

- No stock photography.
- Visuals are generated: procedural 3D, SVG diagrams, type compositions.
- Diagrams use hairline strokes in `--ink-3`, labels in mono.
- Any raster asset must be AVIF/WebP, explicit dimensions, meaningful `alt`.

## 5. Accessibility baseline

- Focus: `2px` `--focus` outline with `2px` offset, never removed.
- Minimum target `44×44px` on touch.
- Headings follow `h1 → h2 → h3` with no skips.
- Decorative 3D/canvas layers are `aria-hidden`.
- Colour is never the only carrier of meaning.
- All interactive sections usable by keyboard alone.

## 6. Do not

- Add a light theme toggle (single art-directed theme).
- Add colour accents per project.
- Use Tailwind's default palette; use the tokens above via `@theme`.
- Animate `filter: blur()` on large surfaces or layout-shifting properties.
