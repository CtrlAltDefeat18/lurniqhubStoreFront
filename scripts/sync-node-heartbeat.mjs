#!/usr/bin/env node
/**
 * LurniqHub store-and-forward node heartbeat sync CLI.
 * Zero external dependencies — runs on Node.js 22+ on personal tinkering servers,
 * on-site modular classroom appliances, or Azure South Africa North relays.
 */
import { readFile, writeFile, unlink } from "node:fs/promises";
import { resolve } from "node:path";

const SPOOL_FILE = resolve(process.cwd(), ".lurniq-sync-spool.json");
const dryRun = process.argv.includes("--dry-run");

const baseUrl = (process.env.LURNIQ_STOREFRONT_URL ?? "http://localhost:3000").replace(/\/+$/, "");
const targetUrl = `${baseUrl}/api/telemetry/sync`;
const token = process.env.LURNIQ_SYNC_TOKEN?.trim() ?? "";

const payload = {
  nodeId: (process.env.LURNIQ_NODE_ID ?? "LH-CORE-00").toUpperCase(),
  label: process.env.LURNIQ_NODE_LABEL ?? "Founder Personal Tinkering Server",
  tier: (process.env.LURNIQ_NODE_TIER ?? "PERSONAL LAB").toUpperCase(),
  powerWatts: Number(process.env.LURNIQ_POWER_WATTS ?? 22),
  simSessions: Number(process.env.LURNIQ_SIM_SESSIONS ?? 15),
  syncMode: process.env.LURNIQ_SYNC_MODE ?? "CLOUDFLARED / AS-AND-WHEN",
  status: (process.env.LURNIQ_NODE_STATUS ?? "ONLINE").toUpperCase(),
  recordedAt: new Date().toISOString(),
};

async function readSpool() {
  try {
    const raw = await readFile(SPOOL_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
      return [];
    }
    return [];
  }
}

async function sendPayload(item) {
  const headers = { "content-type": "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;

  const response = await fetch(targetUrl, {
    method: "POST",
    headers,
    body: JSON.stringify(item),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`HTTP ${response.status}: ${text}`);
  }
  return response.json();
}

async function main() {
  if (dryRun) {
    console.log(
      JSON.stringify(
        {
          mode: "dry-run",
          targetUrl,
          authHeader: token ? "Bearer ***" : "none (dev-open)",
          spoolFile: SPOOL_FILE,
          payload,
        },
        null,
        2,
      ),
    );
    return;
  }

  const queued = await readSpool();
  const batch = [...queued, payload];
  const remaining = [];

  for (const item of batch) {
    try {
      const result = await sendPayload(item);
      console.log(
        `[sync] OK ${item.nodeId} -> ${targetUrl} (${result.storageSource}, ${result.authMode})`,
      );
    } catch (error) {
      console.warn(
        `[sync] Offline/unreachable for ${item.nodeId}; spooling locally: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
      remaining.push(item);
    }
  }

  if (remaining.length > 0) {
    await writeFile(SPOOL_FILE, JSON.stringify(remaining, null, 2) + "\n", "utf8");
    console.log(`[sync] Spool holds ${remaining.length} pending payload(s) in ${SPOOL_FILE}`);
    process.exitCode = 1;
  } else {
    try {
      await unlink(SPOOL_FILE);
    } catch {
      // No spool existed; nothing to remove.
    }
  }
}

main();
