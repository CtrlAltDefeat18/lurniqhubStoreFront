import { getWorkerSecret } from "@/db";
import {
  getNodeHeartbeats,
  upsertNodeHeartbeat,
  type MilestoneCategory,
  type MilestoneStatus,
  type NodeStatus,
  type NodeTier,
} from "@/db/store";

const VALID_TIERS = new Set<NodeTier>(["PERSONAL LAB", "SITE MODULAR", "AZURE SA-NORTH"]);
const VALID_NODE_STATUSES = new Set<NodeStatus>(["ONLINE", "STANDBY", "OFFLINE-AUTONOMOUS"]);
const VALID_CATEGORIES = new Set<MilestoneCategory>(["PILOT", "HARDWARE", "RESEARCH", "PARTNERSHIP"]);
const VALID_MILESTONE_STATUSES = new Set<MilestoneStatus>(["VERIFIED", "ACTIVE", "NEXT"]);

export async function GET() {
  try {
    const [secret, payload] = await Promise.all([
      getWorkerSecret("LURNIQ_SYNC_TOKEN"),
      getNodeHeartbeats(),
    ]);
    return Response.json(
      {
        nodes: payload.nodes,
        storageSource: payload.storageSource,
        syncSocket: "/api/telemetry/sync",
        authConfigured: Boolean(secret),
      },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load sync nodes";
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const configuredSecret = await getWorkerSecret("LURNIQ_SYNC_TOKEN");
    let authMode: "bearer" | "dev-open" = "dev-open";

    if (configuredSecret) {
      const authHeader = request.headers.get("authorization") ?? "";
      if (authHeader !== `Bearer ${configuredSecret}`) {
        return Response.json(
          { error: "Unauthorized: valid Bearer LURNIQ_SYNC_TOKEN required." },
          { status: 401 },
        );
      }
      authMode = "bearer";
    }

    const body = (await request.json()) as {
      nodeId?: string;
      label?: string;
      tier?: string;
      powerWatts?: number;
      simSessions?: number;
      syncMode?: string;
      status?: string;
      recordedAt?: string;
      milestone?: {
        category?: string;
        status?: string;
        title?: string;
        summary?: string;
        metric?: string;
      };
    };

    const nodeId = body.nodeId?.trim().toUpperCase() ?? "";
    const label = body.label?.trim() ?? "";
    const tier = (body.tier?.trim().toUpperCase() ?? "PERSONAL LAB") as NodeTier;
    const status = (body.status?.trim().toUpperCase() ?? "ONLINE") as NodeStatus;
    const syncMode = body.syncMode?.trim().toUpperCase().slice(0, 64) ?? "OPPORTUNISTIC SYNC";
    const powerWatts = Number(body.powerWatts ?? 22);
    const simSessions = Number(body.simSessions ?? 0);

    if (!/^[A-Z0-9-]{3,32}$/.test(nodeId)) {
      return Response.json(
        { error: "nodeId must be 3–32 characters (A–Z, 0–9, hyphen)." },
        { status: 400 },
      );
    }
    if (label.length < 3 || label.length > 80) {
      return Response.json(
        { error: "label must be 3–80 characters." },
        { status: 400 },
      );
    }
    if (!VALID_TIERS.has(tier)) {
      return Response.json({ error: "Invalid node tier." }, { status: 400 });
    }
    if (!VALID_NODE_STATUSES.has(status)) {
      return Response.json({ error: "Invalid node status." }, { status: 400 });
    }
    if (!Number.isFinite(powerWatts) || powerWatts < 0 || powerWatts > 500) {
      return Response.json({ error: "powerWatts must be between 0 and 500." }, { status: 400 });
    }
    if (!Number.isFinite(simSessions) || simSessions < 0 || simSessions > 1_000_000) {
      return Response.json({ error: "simSessions must be a non-negative integer." }, { status: 400 });
    }

    let milestoneInput:
      | {
          category: MilestoneCategory;
          status: MilestoneStatus;
          title: string;
          summary: string;
          metric: string;
        }
      | undefined;

    if (body.milestone) {
      const mCat = (body.milestone.category ?? "HARDWARE").toUpperCase() as MilestoneCategory;
      const mStatus = (body.milestone.status ?? "ACTIVE").toUpperCase() as MilestoneStatus;
      const mTitle = body.milestone.title?.trim() ?? "";
      const mSummary = body.milestone.summary?.trim() ?? "";
      const mMetric = body.milestone.metric?.trim() ?? `${Math.round(powerWatts)}W node sync`;
      if (
        VALID_CATEGORIES.has(mCat) &&
        VALID_MILESTONE_STATUSES.has(mStatus) &&
        mTitle.length >= 4 &&
        mSummary.length >= 10
      ) {
        milestoneInput = {
          category: mCat,
          status: mStatus,
          title: mTitle.slice(0, 120),
          summary: mSummary.slice(0, 420),
          metric: mMetric.slice(0, 80),
        };
      }
    }

    const result = await upsertNodeHeartbeat({
      nodeId,
      label,
      tier,
      powerWatts: Math.round(powerWatts),
      simSessions: Math.round(simSessions),
      syncMode,
      status,
      recordedAt: body.recordedAt,
      milestone: milestoneInput,
    });

    return Response.json({
      ok: true,
      ...result,
      authMode,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to process sync payload";
    return Response.json({ error: message }, { status: 500 });
  }
}
