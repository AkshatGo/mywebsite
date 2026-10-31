# Deployment Documentation — Phase 6

## Platform

**Vercel** — the default and recommended host for this Next.js 16 (App Router) project.

## Build Command

```bash
npm run build
```

This runs Turbopack (Next.js 16 optimized production build), TypeScript typechecking,
and static site generation. All 12 routes are prerendered as static HTML.

## Development Commands

| Purpose | Command |
| --- | --- |
| Typecheck | `npm run typecheck` |
| Lint | `npm run lint` |
| Dev server | `npm run dev` (runs on http://localhost:3000) |
| Production build | `npm run build` |

## Environment Variables

The following `.env*` files are documented but **no secrets are checked into the repo**:

| Variable | Purpose | Required? |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Base URL for the site (defaults to `http://localhost:3000`) | no |
| `RESEND_API_KEY` | Resend API key for email delivery (Phase 5 contact form) | no — form falls back to `mailto:` |
| `SUPABASE_URL` | Supabase project URL for edge function delivery | no — same mailto fallback |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | no — same mailto fallback |

`.env.example` should be committed (it contains no real keys, only variable names).

## Deployment Checklist

- [ ] Run `npm run typecheck` — zero errors
- [ ] Run `npm run lint` — zero errors
- [ ] Run `npm run build` — succeeds, all 12 routes static
- [ ] Verify the production URL renders on desktop (360/768/1280) and mobile (320/375)
- [ ] Verify keyboard focus is visible and reachable on all interactive elements
- [ ] Verify reduced-motion preference disables all non-essential animation
- [ ] Verify the contact form `mailto:` fallback works when no delivery provider is configured
- [ ] Push the commit that updates `PROJECT_PLAN.md` Phase 6 to `✅ complete`

## Known Deployment Risks

| Risk | Mitigation |
| --- | --- |
| 3D canvas hurting LCP/CLS | Canvas is a lazy-imported client island; it renders in a fixed-aspect slot with a poster fallback; the 3D chunk is not part of the initial HTML payload |
| Tailwind v4 token drift | Tokens live in `src/styles/tokens.css` and are mirrored in the `@theme` block of `globals.css` |
| Placeholder content shipping as real data | `contentStatus` gates render visibly empty/placeholder blocks; never invent metrics |
| Provider not configured on deploy | Contact form shows a documented `mailto:` fallback; no silent success state |
| GSAP + RSC mismatch | All GSAP usage is inside explicit client components with refs; never in server components |

## Rollback

Since all routes are prerendered static HTML, a failed deploy can be rolled back by
promoting the previous Vercel deployment. No database migrations or data migrations
are required.