import assert from "node:assert/strict";
import { access, readFile, readdir, stat } from "node:fs/promises";
import test from "node:test";

let cachedWorkerPromise;

async function loadWorker() {
  if (!cachedWorkerPromise) {
    const workerUrl = new URL("../dist/server/index.js", import.meta.url);
    workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
    cachedWorkerPromise = import(workerUrl.href).then((mod) => mod.default);
  }
  return cachedWorkerPromise;
}

async function fetchWorker(path, init = {}) {
  const worker = await loadWorker();
  return worker.fetch(
    new Request(`http://localhost${path}`, init),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the complete flagship storefront and five blueprint SVG plates", async () => {
  const response = await fetchWorker("/", { headers: { accept: "text/html" } });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /Training built/);
  assert.match(html, /The Paradox/);
  assert.match(html, /Toli Senior Secondary School/);
  assert.match(html, /DEDEAT/);
  assert.match(html, /Aphelele Mjobo/);
  assert.match(html, /id="simulation"/);
  assert.match(html, /LH-05/);
  assert.match(html, /COLREG/);
  assert.match(html, /98\.4%/);
  assert.match(html, /22 W/);
  assert.match(html, /id="scale"/);
  assert.match(html, /R10M–R20M/);
  assert.match(html, /R5M–R7M/);
  assert.match(html, /LH-04/);
  assert.match(html, /id="contact"/);
  assert.match(html, /Join the mission ledger/);
  assert.match(html, /Live mission telemetry/);
  assert.equal((html.match(/<svg\b/g) ?? []).length, 5);
  assert.match(html, /data-scroll-heading/);
  assert.match(html, /data-copy-char/);
  assert.match(html, /scroll-heading-word/);
  assert.match(html, /Explore the modular architecture/);
  assert.match(html, /Annotated nautical observation instrument/);
  assert.match(html, /Exploded diagram of the LurniqHub rugged Raspberry Pi field unit/);
  assert.match(html, /LurniqHub Pi-1 through Pi-10 mesh topology/);
  assert.doesNotMatch(html, /<canvas\b|codex-preview|react-loading-skeleton/i);
});

test("removes WebGL and scopes each SVG timeline to its own section", async () => {
  const [layout, page, styles, motion] = await Promise.all([
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/storefront-client.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/diagram-motion.js", import.meta.url), "utf8"),
  ]);

  assert.doesNotMatch(layout, /three@|three\/addons/i);
  assert.doesNotMatch(`${page}\n${styles}\n${motion}`, /WebGLRenderer|morphTarget|mix-blend-mode/i);
  assert.match(layout, /gsap@3\.13\.0\/index\.js/);
  assert.match(layout, /gsap@3\.13\.0\/ScrollTrigger\.js/);
  assert.ok((motion.match(/gsap\.timeline\(/g) ?? []).length >= 4);
  assert.match(motion, /trigger: hero/);
  assert.match(motion, /trigger: assembly/);
  assert.match(motion, /trigger: network/);
  assert.match(motion, /prefers-reduced-motion: reduce/);
  assert.match(motion, /data-scroll-heading/);
  assert.match(motion, /data-copy-char/);
  assert.match(motion, /scrub: 0\.65/);
  assert.match(page, /data-layer="solar"/);
  assert.match(page, /data-layer="mesh"/);
  assert.match(page, /data-layer="content"/);
  assert.match(page, /AssemblyExplorer/);
  const explorer = await readFile(new URL("../app/assembly-explorer.tsx", import.meta.url), "utf8");
  assert.match(explorer, /aria-modal="true"/);
  assert.match(explorer, /role="tablist"/);
  assert.match(explorer, /createPortal/);
  await assert.rejects(access(new URL("../public/assets/hull-base.glb", import.meta.url)));
  await assert.rejects(access(new URL("../public/assets/hero-scene.js", import.meta.url)));
});

test("renders the named Pi-1 through Pi-10 topology with a compact local payload", async () => {
  const page = await readFile(new URL("../app/storefront-client.tsx", import.meta.url), "utf8");
  for (let index = 1; index <= 10; index += 1) assert.match(page, new RegExp(`Pi-${index}`));
  assert.match(page, /role: "Controller"/);
  assert.match(page, /role: "Router"/);
  assert.match(page, /role: "End Node"/);

  const assetsDir = new URL("../dist/client/assets/", import.meta.url);
  const files = await readdir(assetsDir);
  let localPayload = (await stat(new URL("../public/assets/diagram-motion.js", import.meta.url))).size;
  for (const file of files.filter((name) => /\.(js|css)$/.test(name))) {
    localPayload += (await stat(new URL(file, assetsDir))).size;
  }
  assert.ok(localPayload < 600_000, `Local payload was ${localPayload} bytes`);
});

test("serves live telemetry, records supporter inquiries, and accepts hybrid node heartbeats", async () => {
  const telemetryRes = await fetchWorker("/api/telemetry");
  assert.equal(telemetryRes.status, 200);
  const telemetry = await telemetryRes.json();
  assert.equal(telemetry.summary.pilotSchools, 1);
  assert.equal(telemetry.summary.meshNodesPerRoom, 10);
  assert.ok(Array.isArray(telemetry.milestones) && telemetry.milestones.length >= 5);
  assert.ok(Array.isArray(telemetry.nodes) && telemetry.nodes.length >= 3);

  const syncGetRes = await fetchWorker("/api/telemetry/sync");
  assert.equal(syncGetRes.status, 200);
  const syncMeta = await syncGetRes.json();
  assert.equal(syncMeta.syncSocket, "/api/telemetry/sync");

  const syncPostRes = await fetchWorker("/api/telemetry/sync", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      nodeId: "LH-CORE-00",
      label: "Founder Personal Tinkering Server",
      tier: "PERSONAL LAB",
      powerWatts: 21,
      simSessions: 29,
      syncMode: "CLOUDFLARED / AS-AND-WHEN",
      status: "ONLINE",
    }),
  });
  assert.equal(syncPostRes.status, 200);
  const syncResult = await syncPostRes.json();
  assert.equal(syncResult.ok, true);
  assert.equal(syncResult.node.nodeId, "LH-CORE-00");
  assert.equal(syncResult.node.status, "ONLINE");
  assert.equal(syncResult.node.powerWatts, 21);

  const afterSyncRes = await fetchWorker("/api/telemetry");
  const afterSync = await afterSyncRes.json();
  const updatedNode = afterSync.nodes.find((n) => n.nodeId === "LH-CORE-00");
  assert.ok(updatedNode, "Expected LH-CORE-00 node in telemetry payload");
  assert.equal(updatedNode.simSessions, 29);

  const badRes = await fetchWorker("/api/inquiries", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ track: "follow", name: "A", email: "not-an-email" }),
  });
  assert.equal(badRes.status, 400);

  const inquiryRes = await fetchWorker("/api/inquiries", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      track: "invest",
      name: "Test Reviewer",
      email: "reviewer@example.org",
      organization: "Maritime Impact Desk",
      region: "Eastern Cape",
      notes: "Requesting R10M–R20M scale model dossier.",
    }),
  });
  assert.equal(inquiryRes.status, 201);
  const inquiryData = await inquiryRes.json();
  assert.match(inquiryData.receipt.refCode, /^LH-SIG-[A-Z0-9]{4}$/);
  assert.ok(inquiryData.counts.communityBackers >= 1);
});
