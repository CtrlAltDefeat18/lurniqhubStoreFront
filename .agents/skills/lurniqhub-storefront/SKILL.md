---
name: lurniqhub-storefront
description: Build, test, preview, and extend the LurniqHub public storefront on Cloudflare Workers + D1 (vinext, Vite 8, React 19, Drizzle ORM). Enforces the v2 patent-poster blueprint design system.
---
# LurniqHub Storefront

Public storefront for **LurniqHub** — an offline-first, solar-powered, STCW-aligned maritime education venture piloting at Toli Senior Secondary School in Lusikisiki, Eastern Cape.

## Stack & Commands

- **Runtime:** Node.js `>=22.13.0` (`v22.23.x`), `pnpm`
- **Framework:** `vinext` `0.0.50` (Next.js `16.2.6` App Router on Vite `8.0.13` + React `19.2.6`)
- **Edge & Database:** Cloudflare Workers (`@cloudflare/vite-plugin`), D1 SQLite via Drizzle ORM (`db/index.ts`, `db/schema.ts`, `drizzle/`)

```bash
# Install (idempotent)
pnpm install --frozen-lockfile --prefer-offline

# Dev server (prints http://localhost:3000)
pnpm dev

# Production build (builds dist/client and dist/server)
pnpm build

# Rendered-HTML verification tests
# Note: Node v22.23.5 rejects --test-isolation=none in package.json "test" script;
# use node --test directly until package.json is updated.
node --test tests/rendered-html.test.mjs

# Optional: build without @cloudflare/vite-plugin (plain Node SSR check)
CODEX_LOCAL_BUILD=1 pnpm build

# Drizzle migration generation (once tables are added to db/schema.ts)
pnpm db:generate

# Lint & typecheck
pnpm lint
pnpm exec tsc --noEmit
```

## Design System (from `docs/lurniqhub-storefront-architecture-v2.md`)

- **Palette (strict restraint):** Deep Ink Navy (`#0B1C2C`), Aged Paper (`#F5F1E8`), Dawn Amber accent (`#B38C3E`), hairline rules (`rgba(11, 28, 44, 0.2)`). Do not add purple gradients, glowing borders, pill badges, or unrelated SaaS dashboard tropes.
- **Typography:** `Anton` (display uppercase headings) and `Manrope` (body, labels, technical callouts).
- **Illustration language:** Patent-poster technical linework — thin uniform strokes (`--diagram-stroke`), leader lines, small-caps reference labels, numbered plates (`LH-01`, `LH-02`, `LH-03`, ...).
- **Accessibility & reduced motion:** Keep real copy in DOM HTML text (never baked into SVG). Every scroll animation must have a static, fully-resolved equivalent under `prefers-reduced-motion: reduce` and when JS is disabled.
- **Cross-platform gotcha:** Always keep static assets in lowercase `public/` (Linux builds are case-sensitive).

## Key Files

- `docs/lurniqhub-storefront-architecture-v2.md` — creative & architecture ground truth
- `app/storefront-client.tsx` — page content and inline patent SVG diagrams
- `app/assembly-explorer.tsx` — interactive modal architecture explorer
- `app/globals.css` — blueprint design tokens and layout styles
- `public/assets/diagram-motion.js` — reduced-motion-aware GSAP ScrollTrigger timelines
- `db/index.ts`, `db/schema.ts` — Cloudflare D1 Drizzle ORM connection and schema
- `tests/rendered-html.test.mjs` — SSR HTML, accessibility, and bundle-size assertions
