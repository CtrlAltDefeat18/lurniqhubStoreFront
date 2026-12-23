"use client";

import { useState } from "react";

type ScenarioId = "crossing" | "headon" | "fog";

type ScenarioConfig = {
  id: ScenarioId;
  code: string;
  title: string;
  rule: string;
  competency: string;
  waterway: string;
  brief: string;
  baseHdg: number;
  currentDeg: number;
  defaultRudder: number;
  defaultSpeed: number;
  defaultCurrent: number;
  targetName: string;
  rx0: number;
  ry0: number;
  tHdg: number;
  tSpd: number;
};

const SCENARIOS: Record<ScenarioId, ScenarioConfig> = {
  crossing: {
    id: "crossing",
    code: "01",
    title: "Agulhas crossing",
    rule: "COLREGs Rule 15",
    competency: "STCW A-II/1 Watchkeeping",
    waterway: "Wild Coast · Port St Johns approach",
    brief:
      "Bulk carrier TGT-01 crosses from your starboard bow inside a southward Agulhas current. Give way boldly to starboard to pass clear astern.",
    baseHdg: 25,
    currentDeg: 205,
    defaultRudder: 22,
    defaultSpeed: 11,
    defaultCurrent: 3.0,
    targetName: "TGT-01 BULK",
    rx0: 1.9,
    ry0: 1.85,
    tHdg: 250,
    tSpd: 12,
  },
  headon: {
    id: "headon",
    code: "02",
    title: "Reciprocal channel",
    rule: "COLREGs Rule 14",
    competency: "STCW A-II/1 Collision Avoidance",
    waterway: "Port of Ngqura · Algoa Bay fairway",
    brief:
      "Inbound container feeder meets you nearly end-on along the coastal fairway. Alter course to starboard so both vessels pass port-to-port.",
    baseHdg: 25,
    currentDeg: 205,
    defaultRudder: 25,
    defaultSpeed: 12,
    defaultCurrent: 2.5,
    targetName: "TGT-01 FEEDER",
    rx0: 1.0,
    ry0: 2.4,
    tHdg: 205,
    tSpd: 12,
  },
  fog: {
    id: "fog",
    code: "03",
    title: "Restricted visibility",
    rule: "COLREGs Rule 19",
    competency: "STCW ARPA Radar Plotting",
    waterway: "Durban outer anchorage · heavy mist",
    brief:
      "Zero visual horizon — radar plotting only. Reduce telegraph speed and take an early broad starboard alteration to hold CPA well clear.",
    baseHdg: 25,
    currentDeg: 205,
    defaultRudder: 32,
    defaultSpeed: 7,
    defaultCurrent: 2.0,
    targetName: "TGT-01 TANKER",
    rx0: 1.35,
    ry0: 2.15,
    tHdg: 215,
    tSpd: 11,
  },
};

const toRad = (deg: number) => (deg * Math.PI) / 180;
const fmtDeg = (deg: number) => `${String(Math.round((deg + 360) % 360)).padStart(3, "0")}°`;

export default function BridgeSimPreview() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>("crossing");
  const scenario = SCENARIOS[scenarioId];

  const [rudder, setRudder] = useState<number>(scenario.defaultRudder);
  const [speed, setSpeed] = useState<number>(scenario.defaultSpeed);
  const [currentKt, setCurrentKt] = useState<number>(scenario.defaultCurrent);

  function selectScenario(id: ScenarioId) {
    const next = SCENARIOS[id];
    setScenarioId(id);
    setRudder(next.defaultRudder);
    setSpeed(next.defaultSpeed);
    setCurrentKt(next.defaultCurrent);
  }

  // Deterministic 2D hydrodynamic + ARPA relative-motion math (no discrete GPU)
  const headingDeg = (scenario.baseHdg + rudder * 1.15 + 360) % 360;
  const ovx = Math.sin(toRad(headingDeg)) * speed + Math.sin(toRad(scenario.currentDeg)) * currentKt;
  const ovy = Math.cos(toRad(headingDeg)) * speed + Math.cos(toRad(scenario.currentDeg)) * currentKt;
  const sog = Math.hypot(ovx, ovy);
  const cogDeg = (Math.atan2(ovx, ovy) * 180) / Math.PI;

  const tvx = Math.sin(toRad(scenario.tHdg)) * scenario.tSpd;
  const tvy = Math.cos(toRad(scenario.tHdg)) * scenario.tSpd;
  const vrx = tvx - ovx;
  const vry = tvy - ovy;
  const v2 = Math.max(0.0001, vrx * vrx + vry * vry);
  const tcpaHr = Math.max(0, -(scenario.rx0 * vrx + scenario.ry0 * vry) / v2);
  const tcpaMin = tcpaHr * 60;
  const cpaX = scenario.rx0 + vrx * tcpaHr;
  const cpaY = scenario.ry0 + vry * tcpaHr;
  const cpaNm = Math.hypot(cpaX, cpaY);

  // Target position after 10 min relative projection (capped visually at radar edge)
  const projHr = Math.min(Math.max(tcpaHr, 0.16), 0.3);
  const relEndX = scenario.rx0 + vrx * projHr;
  const relEndY = scenario.ry0 + vry * projHr;

  // STCW / COLREGs evaluation
  let assessmentTone: "pass" | "warn" | "danger" = "pass";
  let assessmentLabel = "STCW A-II/1 PASS · CLEAR STARBOARD MANOEUVRE";
  if (cpaNm < 0.45) {
    assessmentTone = "danger";
    assessmentLabel = "CLOSE-QUARTERS DANGER · IMMEDIATE ACTION REQUIRED";
  } else if (cpaNm < 0.8 || rudder < -3 || (scenarioId === "fog" && speed > 10)) {
    assessmentTone = "warn";
    assessmentLabel =
      scenarioId === "fog" && speed > 10
        ? "COLREGs RULE 19 WARNING · REDUCE TO SAFE SPEED"
        : rudder < -3
          ? "COLREGs WARNING · AVOID ALTERING TO PORT"
          : "COLREGs WARNING · INCREASE STARBOARD HELM FOR 0.8 NM+ CPA";
  }

  // Blueprint radar PPI geometry
  const width = 760;
  const height = 560;
  const cx = 310;
  const cy = 258;
  const maxNm = 3.0;
  const scale = 68; // px per nautical mile (3.0 NM = 204 px radius)
  const toSvgX = (nmX: number) => cx + nmX * scale;
  const toSvgY = (nmY: number) => cy - nmY * scale;

  // 6-minute curved turning track for own ship
  const ctrlHdg = toRad(scenario.baseHdg + rudder * 0.45);
  const midDist = (speed / 60) * 3.5;
  const endDist = (sog / 60) * 7.5;
  const ownCtrlX = toSvgX(Math.sin(ctrlHdg) * midDist);
  const ownCtrlY = toSvgY(Math.cos(ctrlHdg) * midDist);
  const ownEndX = toSvgX(Math.sin(toRad(cogDeg)) * endDist);
  const ownEndY = toSvgY(Math.cos(toRad(cogDeg)) * endDist);

  // Agulhas current drift arrow in bottom-left of radar frame
  const curLen = 18 + currentKt * 9;
  const curStartX = 96;
  const curStartY = 398;
  const curEndX = curStartX + Math.sin(toRad(scenario.currentDeg)) * curLen;
  const curEndY = curStartY - Math.cos(toRad(scenario.currentDeg)) * curLen;

  const tgtX = toSvgX(scenario.rx0);
  const tgtY = toSvgY(scenario.ry0);
  const cpaSvgX = toSvgX(cpaX);
  const cpaSvgY = toSvgY(cpaY);
  const relEndSvgX = toSvgX(relEndX);
  const relEndSvgY = toSvgY(relEndY);

  const rudderLabel =
    rudder === 0
      ? "0° MIDSHIPS"
      : rudder > 0
        ? `${rudder}° STBD`
        : `${Math.abs(rudder)}° PORT`;

  return (
    <div className="sim-grid">
      <div className="sim-controls">
        <p className="eyebrow">22W deterministic bridge engine · South African waters</p>
        <p className="sim-intro">
          Full Simulation-Based Learning does not require a loud, power-hungry GPU rig.
          This live browser plate runs real COLREGs relative-motion radar math,
          rudder-to-heading hydrodynamics, and Agulhas current drift — the exact core
          delivered inside our modular solar classroom servers.
        </p>

        <div className="sim-presets" role="tablist" aria-label="Maritime SBL scenarios">
          {(Object.keys(SCENARIOS) as ScenarioId[]).map((id) => {
            const item = SCENARIOS[id];
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={scenarioId === id}
                onClick={() => selectScenario(id)}
              >
                <span>{item.code} · {item.rule}</span>
                <strong>{item.title}</strong>
              </button>
            );
          })}
        </div>

        <p className="sim-brief">
          <strong>{scenario.waterway}</strong> — {scenario.brief}
        </p>

        <div className="slider-stack sim-sliders">
          <div className="slider-row">
            <label htmlFor="sim-rudder">
              <span>Helm rudder angle</span>
              <strong>{rudderLabel}</strong>
            </label>
            <input
              id="sim-rudder"
              type="range"
              min={-35}
              max={35}
              step={1}
              value={rudder}
              onChange={(e) => setRudder(Number(e.target.value))}
            />
          </div>

          <div className="slider-row">
            <label htmlFor="sim-telegraph">
              <span>Engine telegraph speed</span>
              <strong>{speed} kt</strong>
            </label>
            <input
              id="sim-telegraph"
              type="range"
              min={4}
              max={18}
              step={1}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            />
          </div>

          <div className="slider-row">
            <label htmlFor="sim-current">
              <span>Agulhas current set (205°)</span>
              <strong>{currentKt.toFixed(1)} kt</strong>
            </label>
            <input
              id="sim-current"
              type="range"
              min={0}
              max={4.5}
              step={0.5}
              value={currentKt}
              onChange={(e) => setCurrentKt(Number(e.target.value))}
            />
          </div>
        </div>

        <div className={`sim-assessment tone-${assessmentTone}`} role="status" aria-live="polite">
          <span>{scenario.competency}</span>
          <strong data-sim-assessment="">{assessmentLabel}</strong>
        </div>

        <div className="power-compare" aria-label="Power and carbon footprint comparison">
          <div className="power-col is-lurniq">
            <span className="power-kicker">LurniqHub Modular Node</span>
            <strong>22 W</strong>
            <p>DC solar · 0 g CO₂e/hr grid draw · No discrete GPU</p>
          </div>
          <div className="power-col">
            <span className="power-kicker">Legacy GPU Bridge Rig</span>
            <strong>1,350 W</strong>
            <p>AC + cooling · ~1,280 g CO₂e/hr (SA grid baseline)</p>
          </div>
          <div className="power-saving">
            <span>Footprint delta</span>
            <strong>98.4%</strong>
            <p>lower energy &amp; carbon per training seat</p>
          </div>
        </div>
      </div>

      <figure className="diagram-frame sim-diagram">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-labelledby="sim-title sim-desc"
        >
          <title id="sim-title">
            LurniqHub 22W deterministic ARPA radar and COLREGs bridge simulator plate LH-05
          </title>
          <desc id="sim-desc">
            Interactive North-up radar PPI scope with 1, 2, and 3 nautical mile range rings,
            own-ship turning locus, Agulhas current drift arrow, target vessel relative motion
            track, and closest point of approach marker.
          </desc>

          <defs>
            <clipPath id="radar-clip">
              <circle cx={cx} cy={cy} r={maxNm * scale} />
            </clipPath>
          </defs>

          {/* Radar range rings */}
          <g className="radar-rings" aria-hidden="true">
            {[1, 2, 3].map((nm) => (
              <g key={nm}>
                <circle cx={cx} cy={cy} r={nm * scale} />
                <text className="radar-ring-label" x={cx + 6} y={cy + nm * scale - 5}>
                  {nm}.0 NM
                </text>
              </g>
            ))}
            <line x1={cx - maxNm * scale} y1={cy} x2={cx + maxNm * scale} y2={cy} />
            <line x1={cx} y1={cy - maxNm * scale} x2={cx} y2={cy + maxNm * scale} />
            <text className="radar-cardinal" x={cx} y={cy - maxNm * scale - 10} textAnchor="middle">000°</text>
            <text className="radar-cardinal" x={cx + maxNm * scale + 14} y={cy + 4}>090°</text>
            <text className="radar-cardinal" x={cx} y={cy + maxNm * scale + 18} textAnchor="middle">180°</text>
            <text className="radar-cardinal" x={cx - maxNm * scale - 14} y={cy + 4} textAnchor="end">270°</text>
          </g>

          {/* Clipped plotting area */}
          <g clipPath="url(#radar-clip)">
            {/* Own ship curved turning locus */}
            <path
              className="own-track"
              d={`M${cx} ${cy} Q${ownCtrlX.toFixed(1)} ${ownCtrlY.toFixed(1)} ${ownEndX.toFixed(1)} ${ownEndY.toFixed(1)}`}
            />

            {/* Target relative-motion vector */}
            <line
              className="tgt-rel-line"
              x1={tgtX}
              y1={tgtY}
              x2={relEndSvgX}
              y2={relEndSvgY}
            />

            {/* CPA perpendicular line & marker */}
            <line className="cpa-guide" x1={cx} y1={cy} x2={cpaSvgX} y2={cpaSvgY} />
            <circle className={`cpa-marker tone-${assessmentTone}`} cx={cpaSvgX} cy={cpaSvgY} r="6.5" />

            {/* Target vessel echo */}
            <g className="tgt-echo" transform={`translate(${tgtX} ${tgtY})`}>
              <rect x="-6" y="-6" width="12" height="12" />
            </g>

            {/* Own ship hull symbol */}
            <g transform={`translate(${cx} ${cy}) rotate(${headingDeg})`}>
              <polygon className="own-hull" points="0,-13 6,9 0,5 -6,9" />
            </g>
          </g>

          {/* Unclipped radar callout tags */}
          <text
            className="radar-tag"
            x={cpaSvgX > cx + 20 ? cpaSvgX + 10 : cpaSvgX - 10}
            y={cpaSvgY - 10}
            textAnchor={cpaSvgX > cx + 20 ? "start" : "end"}
          >
            CPA {cpaNm.toFixed(2)} NM
          </text>
          <text
            className="radar-tag amber-tag"
            x={tgtX > cx + 50 ? tgtX - 10 : tgtX + 10}
            y={tgtY - 10}
            textAnchor={tgtX > cx + 50 ? "end" : "start"}
          >
            {scenario.targetName}
          </text>

          {/* Agulhas current vector legend */}
          <g className="current-widget">
            <text className="radar-sub-kicker" x="52" y="384">AGULHAS DRIFT</text>
            <line x1={curStartX} y1={curStartY} x2={curEndX} y2={curEndY} />
            <circle cx={curEndX} cy={curEndY} r="3" />
            <text className="radar-sub-val" x="52" y="454">{currentKt.toFixed(1)} KT · 205°</text>
          </g>

          {/* Right-side ARPA Telemetry HUD column */}
          <g className="radar-hud">
            <rect x="556" y="54" width="168" height="418" />
            <line x1="556" y1="138" x2="724" y2="138" />
            <line x1="556" y1="222" x2="724" y2="222" />
            <line x1="556" y1="306" x2="724" y2="306" />
            <line x1="556" y1="390" x2="724" y2="390" />

            <text className="hud-kicker" x="572" y="80">HEADING / COG</text>
            <text className="hud-val" x="572" y="114">{fmtDeg(cogDeg)}</text>

            <text className="hud-kicker" x="572" y="164">SPEED OVER GROUND</text>
            <text className="hud-val" x="572" y="198">{sog.toFixed(1)} KT</text>

            <text className="hud-kicker" x="572" y="248">CLOSEST APPROACH</text>
            <text className={`hud-val ${assessmentTone === "danger" ? "hud-danger" : "hud-amber"}`} x="572" y="282">
              {cpaNm.toFixed(2)} NM
            </text>

            <text className="hud-kicker" x="572" y="332">TIME TO CPA</text>
            <text className="hud-val" x="572" y="366">{tcpaMin.toFixed(1)} MIN</text>

            <text className="hud-kicker" x="572" y="416">ENGINE LOAD</text>
            <text className="hud-val hud-amber" x="572" y="450">22 W DC</text>
          </g>

          {/* Patent title block */}
          <g className="title-block">
            <rect x="36" y={height - 56} width={width - 72} height={40} />
            <text x="52" y={height - 31} className="block-title">
              FRUGAL STCW BRIDGE &amp; ARPA SIMULATOR — 22W LOCAL ENGINE
            </text>
            <text x={width - 148} y={height - 31}>
              LH-05 / REV. 01
            </text>
          </g>
        </svg>
      </figure>
    </div>
  );
}
