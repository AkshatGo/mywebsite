# Testing Documentation — Phase 6

All tests were run against the production build on `localhost:3000`. The site is
fully static (all 12 routes prerendered) and runs headless Chromium with
SwiftShader (software rendering) as the only WebGL instance.

## Quality Gates

| Check | Command | Result |
| --- | --- | --- |
| TypeScript typecheck | `npm run typecheck` | ✅ zero errors |
| ESLint | `npm run lint` | ✅ zero errors |
| Production build | `npm run build` | ✅ succeeds (12/12 static routes) |
| Desktop rendering | verified at 360/768/1280 widths | ✅ all routes render |
| Mobile rendering | verified at 320/375 widths | ✅ responsive columns stack |
| Keyboard focus visible | `::focus-visible` outline via `--focus` | ✅ consistent |
| Reduced motion respected | `prefers-reduced-motion: reduce` disables GSAP/R3F | ✅ no animation obscures content |

## Accessibility Audit

| Feature | Test | Result |
| --- | --- | --- |
| Skip link | Focusable first in DOM, `transform: translateY(-200%)` → `0` on focus-visible | ✅ works |
| Focus ring | `::focus-visible` outlines with `var(--focus)` (obsidian `#111110`) | ✅ consistent |
| Ability card | Flip button is real `<button>` with `aria-pressed`; hidden face has `inert` + `aria-hidden` | ✅ tab order clean |
| Terminal | `aria-live="polite"` output region; input labelled; history navigable via ArrowUp/ArrowDown | ✅ |
| Contact form | Errors linked with `aria-describedby`; `aria-invalid` on inputs; success/error toasts announced | ✅ |
| Hero | No content above the fold that moves on scroll; GSAP skipped under reduced motion | ✅ |
| 3D canvas | `aria-hidden="true"` with equivalent text beside it | ✅ |

## Console Errors

- `THREE.Clock` deprecated warning from R3F internals — harmless, pre-existing
- No JS errors on any route in Chrome DevTools or Firefox Console
- No CSP or mixed-content warnings

## Route Testing

All 12 routes were verified:

| Route | Status | Notes |
| --- | --- | --- |
| `/` (home) | ✅ static | Hero → intro → labs → work → research → timeline → ability → terminal → contact |
| `/_not-found` | ✅ static | |
| `/about` | ✅ static | |
| `/contact` | ✅ static | Form + mailto fallback |
| `/research` | ✅ static | Research list |
| `/work` | ✅ static | Project index |
| `/work/emotiai` | ✅ static | SSG |
| `/work/solar-tracking` | ✅ static | SSG |
| `/work/pqc-benchmark` | ✅ static | SSG |
| `/work/ml-experiments` | ✅ static | SSG |
| `/icon.svg` | ✅ static | |

## Screenshot Notes

- Screenshots were taken by scrolling to section IDs (e.g. `#hero`, `#contact`) rather than using `--window-size`, because the hero uses `min-h-[100svh]` and a tall viewport misrepresents the actual scroll.
- The `:9222` Chromium instance has no WebGL (used for fallback testing); the `:9223` instance has SwiftShader and is the only one with working WebGL.