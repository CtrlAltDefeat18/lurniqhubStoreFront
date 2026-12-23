# LurniqHub DIY Hybrid Architecture Guide
## Personal Modular Hardware ↔ Azure for Students (`South Africa North`) ↔ Cloudflare

This runbook shows how to plug your own pieces together **yourself**, keeping the actual LurniqHub Platform and 22 W STCW ship simulation self-hosted on personal / site-local hardware while Cloudflare keeps the public storefront always online and Azure `South Africa North` (Johannesburg) acts as your low-latency store-and-forward relay.

---

## 1. Topology — Why Every Piece Has One Clear Job

```mermaid
flowchart LR
  subgraph Field["Offline-First Compute (Self-Hosted & Modular)"]
    A["LH-CORE-00\nFounder Personal Tinkering Server\n(~24 W DC · Linux + Docker)"]
    B["LH-TOLI-01 / LH-NODE-*\nOn-Site School Modular Servers\n(~22 W DC · Solar + LiFePO4)"]
  end

  subgraph Azure["Azure for Students (southafricanorth · Johannesburg)"]
    C["LH-SYNC-JNB\nBlob Storage (STCW scenario packs)\n+ Opportunistic Sync Queue"]
  end

  subgraph CF["Cloudflare Edge (R0/mo Baseline)"]
    D["lurniqhub.tech\nWorkers + D1 Storefront\n& Investor/Supporter Ledger"]
    E["Cloudflare Tunnel (cloudflared)\nOutbound-only · Zero Port Forwarding"]
  end

  A -->|"Optional live demo\nsim.lurniqhub.tech"| E
  E --> D
  B -->|"Opportunistic sync\n(when GSM/LTE available)"| C
  A <-->|"Pull/push signed packs\n& heartbeats"| C
  A -->|"POST /api/telemetry/sync\n(Bearer LURNIQ_SYNC_TOKEN)"| D
  C -->|"Forward batched heartbeats\n& milestones"| D
```

- **Personal / On-Site Modular Server (`LH-CORE-00`, `LH-TOLI-01`)**: Runs the full LurniqHub Platform and the `<25 W` deterministic STCW/COLREGs bridge simulator **100% locally offline**. Classrooms keep training when Eskom drops and cellular backhaul disappears.
- **Azure for Students (`southafricanorth` — Johannesburg)**: Keeps South African latency low and stores signed curriculum/scenario blobs plus batched store-and-forward sync payloads using your GitHub Education Azure credit (minimal burn when kept on Blob Cool/Hot + small serverless relay).
- **Cloudflare (`Workers + D1 + Tunnel`)**: Hosts this public storefront (`lurniqhub.tech`) 24/7 even if your home server is turned off, stores supporter/investor/school signups in D1, and gives you optional outbound-only `cloudflared` tunnels to expose a tinkering demo without a static IP or router port forwarding.

---

## 2. Quick Note on DigitalOcean Student Credit (\$200)

GitHub Student Developer Pack **does not activate DigitalOcean credit automatically via GitHub OAuth sign-in**. DigitalOcean requires:
1. Opening [education.github.com/pack](https://education.github.com/pack), clicking DigitalOcean, and copying the **unique promo code**.
2. Creating a standard DigitalOcean account (email + password + card/PayPal verification) and pasting the promo code under **Billing → Promo Code**.

Even if you skip DigitalOcean, **Azure `South Africa North` (Johannesburg) + Cloudflare + your own modular hardware** is strictly stronger for South Africa: DigitalOcean has no South African region, whereas Azure `southafricanorth` sits right in Johannesburg for fast local sync and pairs cleanly with Cloudflare's global edge.

---

## 3. Step-by-Step DIY Wiring Commands

### A. Cloudflare Storefront + D1 Sync Token
Once PR #1 and PR #2 are merged and you have your Cloudflare account ready:

```bash
# 1. Create the real D1 database (copy the returned database_id into your Wrangler config)
npx wrangler d1 create lurniqhub-storefront

# 2. Apply generated Drizzle SQL migrations
npx wrangler d1 execute lurniqhub-storefront --remote --file=./drizzle/0000_flowery_obadiah_stane.sql
npx wrangler d1 execute lurniqhub-storefront --remote --file=./drizzle/0001_flimsy_virginia_dare.sql

# 3. Generate and store a shared Bearer token for /api/telemetry/sync
npx wrangler secret put LURNIQ_SYNC_TOKEN
```

### B. Azure for Students (`southafricanorth`) Scenario Vault
Keep Azure spend tiny by starting with a single Storage Account in Johannesburg (`Standard_LRS`) for signed offline STCW scenario bundles and sync archives:

```bash
az login
az group create --name rg-lurniqhub-jnb --location southafricanorth
az storage account create \
  --name lurniqhubpacks \
  --resource-group rg-lurniqhub-jnb \
  --location southafricanorth \
  --sku Standard_LRS \
  --kind StorageV2
az storage container create \
  --account-name lurniqhubpacks \
  --name stcw-scenarios
```

### C. Plug In Your Personal Server (`LH-CORE-00`) or School Modular Server (`LH-TOLI-01`)
This repo ships a zero-dependency Node.js 22 CLI agent at `scripts/sync-node-heartbeat.mjs` with built-in **offline spooling** (`.lurniq-sync-spool.json`):

```bash
# Test payload safely without sending network requests
node scripts/sync-node-heartbeat.mjs --dry-run

# Sync live to local dev server (dev-open mode when LURNIQ_SYNC_TOKEN is unset)
LURNIQ_STOREFRONT_URL="http://localhost:3000" \
LURNIQ_NODE_ID="LH-CORE-00" \
LURNIQ_NODE_LABEL="Founder Personal Tinkering Server" \
LURNIQ_POWER_WATTS=24 \
LURNIQ_SIM_SESSIONS=18 \
pnpm sync:heartbeat

# Sync live to production Cloudflare storefront with Bearer token
LURNIQ_STOREFRONT_URL="https://lurniqhub.tech" \
LURNIQ_SYNC_TOKEN="<YOUR_TOKEN>" \
LURNIQ_NODE_ID="LH-TOLI-01" \
LURNIQ_NODE_TIER="SITE MODULAR" \
LURNIQ_NODE_STATUS="ONLINE" \
LURNIQ_POWER_WATTS=22 \
pnpm sync:heartbeat
```

If internet drops during a school day, the script automatically writes queued payloads to `.lurniq-sync-spool.json` and flushes them in order on the next successful run. Schedule it every 15–60 minutes with `cron`:

```cron
*/30 * * * * cd /opt/lurniqhub && LURNIQ_STOREFRONT_URL=https://lurniqhub.tech LURNIQ_SYNC_TOKEN=<YOUR_TOKEN> /usr/bin/node scripts/sync-node-heartbeat.mjs
```

### D. Optional Live Demo Tunnel From Home (`cloudflared`)
To share an interactive build from your personal server at `https://sim.lurniqhub.tech` with zero open firewall ports:

```bash
cloudflared tunnel login
cloudflared tunnel create lurniqhub-lab
cloudflared tunnel route dns lurniqhub-lab sim.lurniqhub.tech
cloudflared tunnel run --url http://localhost:8080 lurniqhub-lab
```

---

## 4. Modular Server Hardware Tiers (Subscription Blueprint)

| Tier | Typical Power | Role | Storage & Sync |
| --- | --- | --- | --- |
| **Personal Lab (`LH-CORE-00`)** | ~24 W DC | Founder tinkering, simulation authoring, staging demos | NVMe/SSD + `cloudflared` + opportunistic sync |
| **School Modular Appliance (`LH-TOLI-01`)** | ~22 W DC | Classroom `Pi-1..Pi-10` mesh hub serving 20–40 learners offline | LiFePO4 18h solar buffer + `.lurniq-sync-spool.json` |
| **Legacy Multi-GPU Bridge Rig** | ~1,350 W AC + HVAC | Heavy discrete-GPU desktop simulators | Grid-dependent, ~1,280 g CO₂e/hr (SA grid baseline) |

The core thesis is simple: **deterministic vector simulation + naval hydrodynamics math delivers compliant STCW / SAMSA Simulation-Based Learning at 98.4% lower energy and carbon per seat** than GPU-heavy legacy rigs.
