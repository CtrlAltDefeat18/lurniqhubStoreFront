---
name: lurniqhub-storefront
description: Build, test, preview, and extend the LurniqHub public storefront on Cloudflare Workers + D1 with optional Azure SA-North and self-hosted modular server sync. Enforces the v2 patent-poster blueprint design system.
---
# LurniqHub Storefront

Public storefront for **LurniqHub** — an offline-first, solar-powered, STCW-aligned maritime education venture piloting at Toli Senior Secondary School in Lusikisiki, Eastern Cape.

## Stack & Commands

- **Runtime:** Node.js `>=22.13.0` (`v22.23.x`), `pnpm`
- **Framework:** `vinext` `0.0.50` (Next.js `16.2.6` App Router on Vite `8.0.13` + React `19.2.6`)
- **Edge & Database:** Cloudflare Workers (`@cloudflare/vite-plugin`), D1 SQLite via Drizzle ORM (`db/index.ts`, `db/schema.ts`, `db/store.ts`, `drizzle/`)
- **Hybrid DIY Sync:** Personal modular hardware + Azure for Students (`southafricanorth`) ↔ `/api/telemetry/sync` (see `docs/diy-hybrid-cloudflare-azure-selfhosted.md`)

```bash
# Install (idempotent)
pnpm install --frozen-lockfile --prefer-offline

# Dev server (prints http://localhost:3000 with local D1 binding)
pnpm dev

# Production build (builds dist/client and dist/server)
pnpm build

# Rendered-HTML, blueprint SVG, payload size, and API sync tests
pnpm test

# Drizzle migration generation after editing db/schema.ts
pnpm db:generate

# Dry-run or send a personal/site modular server heartbeat
node scripts/sync-node-heartbeat.mjs --dry-run
pnpm sync:heartbeat

# Typecheck & lint
pnpm exec tsc --noEmit
pnpm lint
```

## Design System (from `docs/lurniqhub-storefront-architecture-v2.md`)

- **Palette (strict restraint):** Deep Ink Navy (`#0B1C2C`), Aged Paper (`#F5F1E8`), Dawn Amber accent (`#B38C3E`), hairline rules (`rgba(11, 28, 44, 0.2)`). Do not add purple gradients, glowing borders, pill badges, or unrelated SaaS dashboard tropes.
- **Typography:** `Anton` (display uppercase headings) and `Manrope` (body, labels, technical callouts).
- **Numbered Plates:** `LH-01` Hero, `LH-02` Assembly, `LH-03` Mesh Signal, `LH-04` Exponential Valuation Projection, `LH-05` 22 W Deterministic STCW Bridge & ARPA Simulator.
- **Accessibility & reduced motion:** Keep real copy in DOM HTML text (never baked into SVG). Wrap `ScrollHeading` words in `.scroll-heading-word` (`white-space: nowrap`) so headings never wrap mid-word. Always portal modals via `createPortal(..., document.body)`.
- **Cross-platform gotcha:** Always keep static assets in lowercase `public/` (Linux builds are case-sensitive).

## Key Files

- `docs/lurniqhub-storefront-architecture-v2.md` — creative & architecture ground truth
- `docs/diy-hybrid-cloudflare-azure-selfhosted.md` — hands-on DIY guide for Personal Hardware + Azure SA-North + Cloudflare
- `app/storefront-client.tsx` — page layout, word-safe `ScrollHeading`, Hero (`LH-01`) & Assembly (`LH-02`) SVGs, node/edge topology data
- `app/bridge-sim-preview.tsx` — interactive 22 W deterministic STCW / COLREGs / ARPA bridge simulation (`LH-05`)
- `app/assembly-explorer.tsx` — portaled, keyboard-accessible modal architecture explorer
- `app/telemetry-ledger.tsx` — `LiveTelemetryStrip` + hybrid node sync bar + filterable `FieldDispatchLedger`
- `app/growth-simulator.tsx` — interactive R5M–R7M floor to R10M–R20M+ valuation & frugal-scalability simulator (`LH-04`)
- `app/network-inspector.tsx` — interactive `Pi-1`–`Pi-10` classroom mesh inspector + grid outage failover toggle (`LH-03`)
- `app/supporter-hub.tsx` — 4-track engagement console backed by `/api/inquiries`
- `app/api/telemetry/route.ts`, `app/api/telemetry/sync/route.ts`, `app/api/inquiries/route.ts` — live API route handlers
- `scripts/sync-node-heartbeat.mjs` — offline-spooling store-and-forward CLI sync agent
- `db/schema.ts`, `db/index.ts`, `db/store.ts` — Cloudflare D1 Drizzle ORM schema (`milestones`, `inquiries`, `node_heartbeats`)
- `cloudflare-env.d.ts` — ambient Cloudflare Workers, D1 & `LURNIQ_SYNC_TOKEN` types
- `tests/rendered-html.test.mjs` — SSR HTML, 5 blueprint SVGs, payload size, and API/sync end-to-end checks
