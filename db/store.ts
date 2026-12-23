import { desc } from "drizzle-orm";
import { tryGetDb } from "./index";
import {
  inquiries,
  milestones,
  nodeHeartbeats,
  type MilestoneRecord,
  type NodeHeartbeatRecord,
} from "./schema";

export type MilestoneCategory = "PILOT" | "HARDWARE" | "RESEARCH" | "PARTNERSHIP";
export type MilestoneStatus = "VERIFIED" | "ACTIVE" | "NEXT";
export type InquiryTrack = "follow" | "invest" | "school" | "research";
export type NodeTier = "PERSONAL LAB" | "SITE MODULAR" | "AZURE SA-NORTH";
export type NodeStatus = "ONLINE" | "STANDBY" | "OFFLINE-AUTONOMOUS";

export type TelemetrySummary = {
  pilotSchools: number;
  meshNodesPerRoom: number;
  stcwModulesAligned: number;
  solarAutonomyHours: number;
  communityBackers: number;
  partnerInquiries: number;
  storageSource: "d1" | "memory";
};

export type TelemetryPayload = {
  summary: TelemetrySummary;
  milestones: MilestoneRecord[];
  nodes: NodeHeartbeatRecord[];
};

const SEED_MILESTONES: Array<Omit<MilestoneRecord, "id">> = [
  {
    code: "LH-M01",
    category: "PILOT",
    status: "VERIFIED",
    title: "Toli Senior Secondary School pilot launchpad",
    summary:
      "Flagship maritime classroom site in Lusikisiki on South Africa's Wild Coast — proving offline-first delivery inside real rural grid and connectivity constraints.",
    metric: "01 active flagship site",
    recordedAt: "2026-04-12",
  },
  {
    code: "LH-M02",
    category: "HARDWARE",
    status: "VERIFIED",
    title: "10-node solar Raspberry Pi classroom mesh",
    summary:
      "Modular LH-02 field unit and Pi-1 controller / Pi-2–Pi-3 router / Pi-4–Pi-10 end-node topology engineered to run independent of mains power and cellular backhaul.",
    metric: "10 nodes · 18h solar buffer",
    recordedAt: "2026-06-08",
  },
  {
    code: "LH-M03",
    category: "PARTNERSHIP",
    status: "VERIFIED",
    title: "DEDEAT Eastern Cape stakeholder symposium",
    summary:
      "Presented the offline-first maritime education thesis directly into the provincial economic development and education policy conversation.",
    metric: "Provincial stakeholder brief",
    recordedAt: "2026-07-16",
  },
  {
    code: "LH-M04",
    category: "RESEARCH",
    status: "ACTIVE",
    title: "MCom empirical study: Frugal Scalability Paradox",
    summary:
      "Testing how hyper-local, solar-powered delivery preserves non-negotiable global STCW certification standards while driving marginal cost per learner sharply down.",
    metric: "12 STCW core units mapped",
    recordedAt: "2026-09-22",
  },
  {
    code: "LH-M05",
    category: "PARTNERSHIP",
    status: "NEXT",
    title: "Eastern Cape coastal & TVET cohort 2 expansion",
    summary:
      "Standardised replication kit targeting multi-school rollouts, SETA/CSI institutional licenses, and the R10M–R20M YoY exponential scaling corridor.",
    metric: "5 → 145 target sites (Y1–Y5)",
    recordedAt: "2026-12-23",
  },
];

const SEED_NODES: NodeHeartbeatRecord[] = [
  {
    nodeId: "LH-CORE-00",
    label: "Founder Personal Tinkering Server",
    tier: "PERSONAL LAB",
    powerWatts: 24,
    simSessions: 14,
    syncMode: "CLOUDFLARED / AS-AND-WHEN",
    status: "STANDBY",
    lastSeenAt: "2026-12-23T08:00:00Z",
  },
  {
    nodeId: "LH-SYNC-JNB",
    label: "Azure SA-North Store & Forward Relay",
    tier: "AZURE SA-NORTH",
    powerWatts: 0,
    simSessions: 0,
    syncMode: "JOHANNESBURG BLOB + QUEUE",
    status: "STANDBY",
    lastSeenAt: "2026-12-23T08:00:00Z",
  },
  {
    nodeId: "LH-TOLI-01",
    label: "Toli SSS Modular Classroom Server",
    tier: "SITE MODULAR",
    powerWatts: 22,
    simSessions: 38,
    syncMode: "OFFLINE LOCAL · OPPORTUNISTIC SYNC",
    status: "OFFLINE-AUTONOMOUS",
    lastSeenAt: "2026-12-23T08:00:00Z",
  },
];

type MemoryInquiry = {
  id: number;
  refCode: string;
  track: InquiryTrack;
  name: string;
  email: string;
  organization: string;
  region: string;
  notes: string;
  createdAt: string;
};

const memoryMilestones: MilestoneRecord[] = SEED_MILESTONES.map((item, idx) => ({
  id: idx + 1,
  ...item,
}));
const memoryNodes: Map<string, NodeHeartbeatRecord> = new Map(
  SEED_NODES.map((node) => [node.nodeId, { ...node }]),
);
const memoryInquiries: MemoryInquiry[] = [];

const CREATE_MILESTONES_SQL = `
CREATE TABLE IF NOT EXISTS milestones (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  code TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  metric TEXT NOT NULL,
  recorded_at TEXT NOT NULL
)`;

const CREATE_INQUIRIES_SQL = `
CREATE TABLE IF NOT EXISTS inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  ref_code TEXT NOT NULL,
  track TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  organization TEXT DEFAULT '' NOT NULL,
  region TEXT DEFAULT '' NOT NULL,
  notes TEXT DEFAULT '' NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
)`;

const CREATE_NODES_SQL = `
CREATE TABLE IF NOT EXISTS node_heartbeats (
  node_id TEXT PRIMARY KEY NOT NULL,
  label TEXT NOT NULL,
  tier TEXT NOT NULL,
  power_watts INTEGER NOT NULL,
  sim_sessions INTEGER NOT NULL,
  sync_mode TEXT NOT NULL,
  status TEXT NOT NULL,
  last_seen_at TEXT NOT NULL
)`;

const CREATE_MILESTONES_INDEX_SQL = `
CREATE UNIQUE INDEX IF NOT EXISTS idx_milestones_code ON milestones (code)`;

const DEDUPE_MILESTONES_SQL = `
DELETE FROM milestones WHERE id NOT IN (SELECT MIN(id) FROM milestones GROUP BY code)`;

const INSERT_SEED_SQL = `
INSERT OR IGNORE INTO milestones (code, category, status, title, summary, metric, recorded_at)
VALUES (?, ?, ?, ?, ?, ?, ?)`;

const INSERT_SEED_NODE_SQL = `
INSERT OR IGNORE INTO node_heartbeats (node_id, label, tier, power_watts, sim_sessions, sync_mode, status, last_seen_at)
VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

const UPSERT_NODE_SQL = `
INSERT INTO node_heartbeats (node_id, label, tier, power_watts, sim_sessions, sync_mode, status, last_seen_at)
VALUES (?, ?, ?, ?, ?, ?, ?, ?)
ON CONFLICT(node_id) DO UPDATE SET
  label = excluded.label,
  tier = excluded.tier,
  power_watts = excluded.power_watts,
  sim_sessions = excluded.sim_sessions,
  sync_mode = excluded.sync_mode,
  status = excluded.status,
  last_seen_at = excluded.last_seen_at`;

let d1ReadyPromise: Promise<void> | null = null;

async function ensureD1Ready(raw: D1Database) {
  if (!d1ReadyPromise) {
    d1ReadyPromise = (async () => {
      await raw.prepare(CREATE_MILESTONES_SQL).run();
      await raw.prepare(CREATE_INQUIRIES_SQL).run();
      await raw.prepare(CREATE_NODES_SQL).run();
      await raw.prepare(DEDUPE_MILESTONES_SQL).run();
      await raw.prepare(CREATE_MILESTONES_INDEX_SQL).run();
      for (const row of SEED_MILESTONES) {
        await raw
          .prepare(INSERT_SEED_SQL)
          .bind(row.code, row.category, row.status, row.title, row.summary, row.metric, row.recordedAt)
          .run();
      }
      for (const node of SEED_NODES) {
        await raw
          .prepare(INSERT_SEED_NODE_SQL)
          .bind(
            node.nodeId,
            node.label,
            node.tier,
            node.powerWatts,
            node.simSessions,
            node.syncMode,
            node.status,
            node.lastSeenAt,
          )
          .run();
      }
    })().catch((err) => {
      d1ReadyPromise = null;
      throw err;
    });
  }
  await d1ReadyPromise;
}

export async function getNodeHeartbeats(): Promise<{
  nodes: NodeHeartbeatRecord[];
  storageSource: "d1" | "memory";
}> {
  const handle = await tryGetDb();
  if (handle) {
    await ensureD1Ready(handle.raw);
    const rows = await handle.db.select().from(nodeHeartbeats);
    rows.sort((a, b) => a.nodeId.localeCompare(b.nodeId));
    return { nodes: rows, storageSource: "d1" };
  }
  return {
    nodes: [...memoryNodes.values()].sort((a, b) => a.nodeId.localeCompare(b.nodeId)),
    storageSource: "memory",
  };
}

export async function getTelemetry(): Promise<TelemetryPayload> {
  const handle = await tryGetDb();
  if (handle) {
    await ensureD1Ready(handle.raw);
    const [rows, inquiryRows, nodeRows] = await Promise.all([
      handle.db.select().from(milestones).orderBy(desc(milestones.recordedAt), desc(milestones.id)).limit(50),
      handle.db.select({ track: inquiries.track }).from(inquiries),
      handle.db.select().from(nodeHeartbeats),
    ]);
    nodeRows.sort((a, b) => a.nodeId.localeCompare(b.nodeId));
    const partnerInquiries = inquiryRows.filter((row) => row.track !== "follow").length;
    return {
      summary: {
        pilotSchools: 1,
        meshNodesPerRoom: 10,
        stcwModulesAligned: 12,
        solarAutonomyHours: 18,
        communityBackers: inquiryRows.length,
        partnerInquiries,
        storageSource: "d1",
      },
      milestones: rows,
      nodes: nodeRows,
    };
  }

  const partnerInquiries = memoryInquiries.filter((row) => row.track !== "follow").length;
  return {
    summary: {
      pilotSchools: 1,
      meshNodesPerRoom: 10,
      stcwModulesAligned: 12,
      solarAutonomyHours: 18,
      communityBackers: memoryInquiries.length,
      partnerInquiries,
      storageSource: "memory",
    },
    milestones: [...memoryMilestones].sort((a, b) =>
      b.recordedAt.localeCompare(a.recordedAt) || b.id - a.id
    ),
    nodes: [...memoryNodes.values()].sort((a, b) => a.nodeId.localeCompare(b.nodeId)),
  };
}

export async function addMilestone(input: {
  category: MilestoneCategory;
  status: MilestoneStatus;
  title: string;
  summary: string;
  metric: string;
}): Promise<{ milestone: MilestoneRecord; storageSource: "d1" | "memory" }> {
  const recordedAt = new Date().toISOString().slice(0, 10);
  const handle = await tryGetDb();
  if (handle) {
    await ensureD1Ready(handle.raw);
    const countRows = await handle.db.select({ id: milestones.id }).from(milestones);
    const code = `LH-M${String(countRows.length + 1).padStart(2, "0")}`;
    const [inserted] = await handle.db
      .insert(milestones)
      .values({
        code,
        category: input.category,
        status: input.status,
        title: input.title,
        summary: input.summary,
        metric: input.metric,
        recordedAt,
      })
      .returning();
    return { milestone: inserted, storageSource: "d1" };
  }

  const nextId = memoryMilestones.length + 1;
  const milestone: MilestoneRecord = {
    id: nextId,
    code: `LH-M${String(nextId).padStart(2, "0")}`,
    category: input.category,
    status: input.status,
    title: input.title,
    summary: input.summary,
    metric: input.metric,
    recordedAt,
  };
  memoryMilestones.push(milestone);
  return { milestone, storageSource: "memory" };
}

export async function upsertNodeHeartbeat(input: {
  nodeId: string;
  label: string;
  tier: NodeTier;
  powerWatts: number;
  simSessions: number;
  syncMode: string;
  status: NodeStatus;
  recordedAt?: string;
  milestone?: {
    category: MilestoneCategory;
    status: MilestoneStatus;
    title: string;
    summary: string;
    metric: string;
  };
}): Promise<{
  node: NodeHeartbeatRecord;
  milestone: MilestoneRecord | null;
  storageSource: "d1" | "memory";
}> {
  const lastSeenAt = input.recordedAt ?? new Date().toISOString();
  const node: NodeHeartbeatRecord = {
    nodeId: input.nodeId,
    label: input.label,
    tier: input.tier,
    powerWatts: input.powerWatts,
    simSessions: input.simSessions,
    syncMode: input.syncMode,
    status: input.status,
    lastSeenAt,
  };

  const handle = await tryGetDb();
  let insertedMilestone: MilestoneRecord | null = null;
  if (handle) {
    await ensureD1Ready(handle.raw);
    await handle.raw
      .prepare(UPSERT_NODE_SQL)
      .bind(
        node.nodeId,
        node.label,
        node.tier,
        node.powerWatts,
        node.simSessions,
        node.syncMode,
        node.status,
        node.lastSeenAt,
      )
      .run();
    if (input.milestone) {
      const res = await addMilestone(input.milestone);
      insertedMilestone = res.milestone;
    }
    return { node, milestone: insertedMilestone, storageSource: "d1" };
  }

  memoryNodes.set(node.nodeId, node);
  if (input.milestone) {
    const res = await addMilestone(input.milestone);
    insertedMilestone = res.milestone;
  }
  return { node, milestone: insertedMilestone, storageSource: "memory" };
}

function makeRefCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `LH-SIG-${suffix}`;
}

export async function addInquiry(input: {
  track: InquiryTrack;
  name: string;
  email: string;
  organization: string;
  region: string;
  notes: string;
}): Promise<{
  receipt: { refCode: string; track: InquiryTrack; name: string; createdAt: string; storageSource: "d1" | "memory" };
  counts: { communityBackers: number; partnerInquiries: number };
}> {
  const refCode = makeRefCode();
  const handle = await tryGetDb();
  if (handle) {
    await ensureD1Ready(handle.raw);
    const [inserted] = await handle.db
      .insert(inquiries)
      .values({
        refCode,
        track: input.track,
        name: input.name,
        email: input.email,
        organization: input.organization,
        region: input.region,
        notes: input.notes,
      })
      .returning();
    const allRows = await handle.db.select({ track: inquiries.track }).from(inquiries);
    return {
      receipt: {
        refCode: inserted.refCode,
        track: input.track,
        name: inserted.name,
        createdAt: inserted.createdAt,
        storageSource: "d1",
      },
      counts: {
        communityBackers: allRows.length,
        partnerInquiries: allRows.filter((row) => row.track !== "follow").length,
      },
    };
  }

  const createdAt = new Date().toISOString();
  memoryInquiries.push({
    id: memoryInquiries.length + 1,
    refCode,
    track: input.track,
    name: input.name,
    email: input.email,
    organization: input.organization,
    region: input.region,
    notes: input.notes,
    createdAt,
  });
  return {
    receipt: {
      refCode,
      track: input.track,
      name: input.name,
      createdAt,
      storageSource: "memory",
    },
    counts: {
      communityBackers: memoryInquiries.length,
      partnerInquiries: memoryInquiries.filter((row) => row.track !== "follow").length,
    },
  };
}
