"use client";

import { useEffect, useState, type FormEvent } from "react";

export type MilestoneCategory = "PILOT" | "HARDWARE" | "RESEARCH" | "PARTNERSHIP";
export type MilestoneStatus = "VERIFIED" | "ACTIVE" | "NEXT";

export type MilestoneItem = {
  id: number;
  code: string;
  category: string;
  status: string;
  title: string;
  summary: string;
  metric: string;
  recordedAt: string;
};

export type NodeHeartbeatItem = {
  nodeId: string;
  label: string;
  tier: string;
  powerWatts: number;
  simSessions: number;
  syncMode: string;
  status: string;
  lastSeenAt: string;
};

export type TelemetrySummary = {
  pilotSchools: number;
  meshNodesPerRoom: number;
  stcwModulesAligned: number;
  solarAutonomyHours: number;
  communityBackers: number;
  partnerInquiries: number;
  storageSource: "d1" | "memory";
};

const FALLBACK_SUMMARY: TelemetrySummary = {
  pilotSchools: 1,
  meshNodesPerRoom: 10,
  stcwModulesAligned: 12,
  solarAutonomyHours: 18,
  communityBackers: 0,
  partnerInquiries: 0,
  storageSource: "d1",
};

const FALLBACK_NODES: NodeHeartbeatItem[] = [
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

const FALLBACK_MILESTONES: MilestoneItem[] = [
  {
    id: 1,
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
    id: 2,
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
    id: 3,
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
    id: 4,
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
    id: 5,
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

const FILTERS: Array<"ALL" | MilestoneCategory> = [
  "ALL",
  "PILOT",
  "HARDWARE",
  "RESEARCH",
  "PARTNERSHIP",
];

function useLiveTelemetry() {
  const [summary, setSummary] = useState<TelemetrySummary>(FALLBACK_SUMMARY);
  const [milestones, setMilestones] = useState<MilestoneItem[]>(FALLBACK_MILESTONES);
  const [nodes, setNodes] = useState<NodeHeartbeatItem[]>(FALLBACK_NODES);
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/telemetry", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: {
        summary?: TelemetrySummary;
        milestones?: MilestoneItem[];
        nodes?: NodeHeartbeatItem[];
      } | null) => {
        if (!active || !data) return;
        if (data.summary) setSummary(data.summary);
        if (Array.isArray(data.milestones) && data.milestones.length > 0) {
          setMilestones(data.milestones);
        }
        if (Array.isArray(data.nodes) && data.nodes.length > 0) {
          setNodes(data.nodes);
        }
        setSynced(true);
      })
      .catch(() => {
        // Keep static verified baseline visible if offline or API unreachable.
      });

    const onSupportersUpdate = (event: Event) => {
      const detail = (event as CustomEvent<{ communityBackers?: number; partnerInquiries?: number }>).detail;
      if (!detail) return;
      setSummary((prev) => ({
        ...prev,
        communityBackers: detail.communityBackers ?? prev.communityBackers,
        partnerInquiries: detail.partnerInquiries ?? prev.partnerInquiries,
      }));
    };

    window.addEventListener("lurniqhub:supporters-updated", onSupportersUpdate);
    return () => {
      active = false;
      window.removeEventListener("lurniqhub:supporters-updated", onSupportersUpdate);
    };
  }, []);

  return { summary, milestones, setMilestones, nodes, synced };
}

export function LiveTelemetryStrip() {
  const { summary, synced } = useLiveTelemetry();

  return (
    <aside className="telemetry-strip" aria-label="Live mission telemetry">
      <div className="telemetry-cell">
        <span className="telemetry-kicker">PILOT SITE · VERIFIED</span>
        <strong>{String(summary.pilotSchools).padStart(2, "0")}</strong>
        <span className="telemetry-meta">Toli SSS, Lusikisiki</span>
      </div>
      <div className="telemetry-cell">
        <span className="telemetry-kicker">MESH TOPOLOGY</span>
        <strong>{String(summary.meshNodesPerRoom).padStart(2, "0")}</strong>
        <span className="telemetry-meta">Pi nodes / classroom</span>
      </div>
      <div className="telemetry-cell">
        <span className="telemetry-kicker">STCW CORE UNITS</span>
        <strong>{String(summary.stcwModulesAligned).padStart(2, "0")}</strong>
        <span className="telemetry-meta">Offline curriculum bank</span>
      </div>
      <div className="telemetry-cell">
        <span className="telemetry-kicker">SOLAR AUTONOMY</span>
        <strong>{summary.solarAutonomyHours}H</strong>
        <span className="telemetry-meta">Grid-independent buffer</span>
      </div>
      <div className="telemetry-cell telemetry-cell-live">
        <span className="telemetry-kicker">
          {synced ? `LIVE LEDGER · ${summary.storageSource.toUpperCase()}` : "LIVE LEDGER"}
        </span>
        <strong data-supporter-count="">{String(summary.communityBackers).padStart(2, "0")}</strong>
        <a href="#contact" className="telemetry-link">Back the mission →</a>
      </div>
    </aside>
  );
}

export function FieldDispatchLedger() {
  const { milestones, setMilestones, nodes, synced, summary } = useLiveTelemetry();
  const [filter, setFilter] = useState<"ALL" | MilestoneCategory>("ALL");
  const [composerOpen, setComposerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [category, setCategory] = useState<MilestoneCategory>("PILOT");
  const [status, setStatus] = useState<MilestoneStatus>("ACTIVE");
  const [title, setTitle] = useState("");
  const [metric, setMetric] = useState("");
  const [summaryText, setSummaryText] = useState("");

  const visible = filter === "ALL"
    ? milestones
    : milestones.filter((item) => item.category === filter);

  async function handlePublish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/telemetry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          category,
          status,
          title,
          metric: metric || "Logged via storefront",
          summary: summaryText,
        }),
      });
      const data = (await response.json()) as {
        milestone?: MilestoneItem;
        error?: string;
        storageSource?: string;
      };
      if (!response.ok || !data.milestone) {
        setError(data.error ?? "Unable to record field dispatch.");
        return;
      }
      setMilestones((prev) => [data.milestone!, ...prev]);
      setTitle("");
      setMetric("");
      setSummaryText("");
      setFilter("ALL");
      setComposerOpen(false);
      setNotice(`Logged ${data.milestone.code} to ${(data.storageSource ?? "d1").toUpperCase()} ledger.`);
    } catch {
      setError("Network error while saving field dispatch.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="ledger-shell">
      <div className="hybrid-nodes-bar" aria-label="Hybrid node sync status">
        <div className="hybrid-nodes-head">
          <span>HYBRID SYNC TOPOLOGY · SOCKET /API/TELEMETRY/SYNC</span>
          <span>PERSONAL LAB ↔ AZURE SA-NORTH ↔ CLOUDFLARE</span>
        </div>
        <div className="hybrid-nodes-grid">
          {nodes.map((node) => (
            <article key={node.nodeId} className="hybrid-node-card">
              <div className="hybrid-node-top">
                <strong>{node.nodeId}</strong>
                <span className={`hybrid-status st-${node.status.toLowerCase()}`}>
                  {node.status}
                </span>
              </div>
              <p className="hybrid-node-label">{node.label}</p>
              <p className="hybrid-node-meta">
                {node.tier} · {node.powerWatts > 0 ? `${node.powerWatts}W DC` : "CLOUD RELAY"}
                {node.simSessions > 0 ? ` · ${node.simSessions} sim runs` : ""}
              </p>
              <p className="hybrid-node-mode">{node.syncMode}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="ledger-toolbar">
        <div className="ledger-filters" role="tablist" aria-label="Filter traction dispatches">
          {FILTERS.map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={filter === key}
              onClick={() => setFilter(key)}
            >
              {key}
            </button>
          ))}
        </div>
        <div className="ledger-actions">
          <span className="ledger-source">
            {synced ? `SYNCED: ${summary.storageSource.toUpperCase()} · ${milestones.length} ENTRIES` : "STATIC BASELINE"}
          </span>
          <button
            type="button"
            className="ledger-toggle"
            onClick={() => setComposerOpen((prev) => !prev)}
            aria-expanded={composerOpen}
          >
            {composerOpen ? "Close dispatch form −" : "Publish field dispatch +"}
          </button>
        </div>
      </div>

      {notice && <p className="ledger-notice" role="status">{notice}</p>}

      {composerOpen && (
        <form className="dispatch-form" onSubmit={handlePublish}>
          <p className="eyebrow">Log live build milestone</p>
          <div className="dispatch-grid">
            <label>
              <span>Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as MilestoneCategory)}
              >
                <option value="PILOT">PILOT</option>
                <option value="HARDWARE">HARDWARE</option>
                <option value="RESEARCH">RESEARCH</option>
                <option value="PARTNERSHIP">PARTNERSHIP</option>
              </select>
            </label>
            <label>
              <span>Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as MilestoneStatus)}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="VERIFIED">VERIFIED</option>
                <option value="NEXT">NEXT</option>
              </select>
            </label>
            <label className="dispatch-span-2">
              <span>Milestone headline</span>
              <input
                type="text"
                required
                minLength={4}
                maxLength={120}
                placeholder="e.g. Solar charge controller enclosure sealed for Cohort 2"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label>
              <span>Key metric</span>
              <input
                type="text"
                maxLength={80}
                placeholder="e.g. 98.4% uptime · 40 learners"
                value={metric}
                onChange={(e) => setMetric(e.target.value)}
              />
            </label>
            <label className="dispatch-span-2">
              <span>Field summary</span>
              <textarea
                required
                minLength={10}
                maxLength={420}
                rows={3}
                placeholder="Plain-language update for funders, schools, and researchers."
                value={summaryText}
                onChange={(e) => setSummaryText(e.target.value)}
              />
            </label>
          </div>
          {error && <p className="dispatch-error" role="alert">{error}</p>}
          <button type="submit" className="dispatch-submit" disabled={submitting}>
            {submitting ? "Recording dispatch..." : "Record to live ledger ↗"}
          </button>
        </form>
      )}

      <ol className="traction-list">
        {visible.map((item) => (
          <li key={item.id}>
            <div className="dispatch-meta">
              <span>{item.code} / {item.category}</span>
              <span className={`dispatch-status status-${item.status.toLowerCase()}`}>
                {item.status}
              </span>
              <time dateTime={item.recordedAt}>{item.recordedAt}</time>
            </div>
            <h3>{item.title}</h3>
            <p>{item.summary}</p>
            <p className="dispatch-metric">{item.metric}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
