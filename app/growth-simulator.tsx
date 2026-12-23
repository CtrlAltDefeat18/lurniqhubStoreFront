"use client";

import { useState } from "react";

type PresetId = "floor" | "target" | "sadc";

const PRESETS: Record<
  PresetId,
  {
    code: string;
    label: string;
    band: string;
    year5Sites: number;
    annualLicense: number;
    multiple: number;
    note: string;
  }
> = {
  floor: {
    code: "01",
    label: "Conservative floor",
    band: "R5M–R7M",
    year5Sites: 55,
    annualLicense: 32000,
    multiple: 3.4,
    note: "Eastern Cape coastal cluster + select partner hubs without SADC licensing.",
  },
  target: {
    code: "02",
    label: "Exponential target",
    band: "R10M–R20M",
    year5Sites: 145,
    annualLicense: 36000,
    multiple: 3.6,
    note: "Wild Coast pilot → provincial maritime schools → national TVET & SETA contracts.",
  },
  sadc: {
    code: "03",
    label: "SADC corridor scale",
    band: "R25M+",
    year5Sites: 210,
    annualLicense: 42000,
    multiple: 4.0,
    note: "Cross-border coastal licensing with reusable STCW curriculum and solar mesh kits.",
  },
};

function formatZarMillions(value: number): string {
  return `R${(value / 1_000_000).toFixed(1)}M`;
}

function formatZarWhole(value: number): string {
  return `R${Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")}`;
}

export default function GrowthSimulator() {
  const [activePreset, setActivePreset] = useState<PresetId>("target");
  const [year5Sites, setYear5Sites] = useState(PRESETS.target.year5Sites);
  const [annualLicense, setAnnualLicense] = useState(PRESETS.target.annualLicense);
  const [multiple, setMultiple] = useState(PRESETS.target.multiple);

  const startSites = 5;
  const learnersPerSite = 180;
  const points = Array.from({ length: 5 }, (_, idx) => {
    const sites = Math.round(startSites * Math.pow(year5Sites / startSites, idx / 4));
    const arr = sites * annualLicense;
    const valuation = arr * multiple;
    const costPerLearner = Math.round(1450 * Math.pow(sites, -0.37));
    return { year: `Y${idx + 1}`, sites, arr, valuation, costPerLearner };
  });

  const final = points[points.length - 1];
  const cagr = Math.round((Math.pow(final.arr / points[0].arr, 1 / 4) - 1) * 100);
  const cumulativeLearners = points.reduce((sum, p) => sum + p.sites * learnersPerSite, 0);

  const zoneStatus =
    final.valuation >= 10_000_000 && final.valuation <= 22_000_000
      ? "TARGET EXIT ZONE (R10M–R20M)"
      : final.valuation > 22_000_000
        ? "BREAKOUT SCALE (ABOVE R20M)"
        : final.valuation >= 5_000_000
          ? "FALLBACK FLOOR (R5M–R7M+)"
          : "BELOW EXIT FLOOR";

  // Blueprint SVG coordinate space
  const width = 760;
  const height = 470;
  const padLeft = 86;
  const padRight = 56;
  const padTop = 58;
  const padBottom = 104;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxVal = Math.max(24_000_000, Math.ceil(final.valuation / 5_000_000) * 5_000_000);

  const xFor = (index: number) => padLeft + (index / 4) * plotW;
  const yFor = (value: number) => padTop + plotH - (value / maxVal) * plotH;

  const pathD = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"}${xFor(idx).toFixed(1)} ${yFor(p.valuation).toFixed(1)}`)
    .join(" ");

  const yFloorLow = yFor(5_000_000);
  const yFloorHigh = yFor(7_000_000);
  const yTargetLow = yFor(10_000_000);
  const yTargetHigh = yFor(20_000_000);

  function applyPreset(id: PresetId) {
    setActivePreset(id);
    setYear5Sites(PRESETS[id].year5Sites);
    setAnnualLicense(PRESETS[id].annualLicense);
    setMultiple(PRESETS[id].multiple);
  }

  return (
    <div className="scale-grid">
      <div className="scale-controls">
        <p className="eyebrow">Interactive valuation plate · illustrative model</p>
        <p className="scale-intro">
          Model the compounding trajectory from the Toli SSS pilot to an exit-ready
          maritime education platform. Every additional school amortises the shared
          STCW core across more learners while multiplying recurring institutional revenue.
        </p>

        <div className="preset-tabs" role="tablist" aria-label="Growth scenario presets">
          {(Object.keys(PRESETS) as PresetId[]).map((id) => {
            const preset = PRESETS[id];
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activePreset === id}
                onClick={() => applyPreset(id)}
              >
                <span>{preset.code}</span>
                <strong>{preset.label}</strong>
                <em>{preset.band}</em>
              </button>
            );
          })}
        </div>

        <p className="preset-note">{PRESETS[activePreset].note}</p>

        <div className="slider-stack">
          <div className="slider-row">
            <label htmlFor="sim-sites">
              <span>Year-5 deployed schools / TVET hubs</span>
              <strong>{year5Sites} sites</strong>
            </label>
            <input
              id="sim-sites"
              type="range"
              min={25}
              max={240}
              step={5}
              value={year5Sites}
              onChange={(e) => setYear5Sites(Number(e.target.value))}
            />
          </div>

          <div className="slider-row">
            <label htmlFor="sim-license">
              <span>Annual SETA / school license per site</span>
              <strong>{formatZarWhole(annualLicense)} / yr</strong>
            </label>
            <input
              id="sim-license"
              type="range"
              min={20000}
              max={60000}
              step={1000}
              value={annualLicense}
              onChange={(e) => setAnnualLicense(Number(e.target.value))}
            />
          </div>

          <div className="slider-row">
            <label htmlFor="sim-multiple">
              <span>Strategic valuation multiple (× ARR)</span>
              <strong>{multiple.toFixed(1)}×</strong>
            </label>
            <input
              id="sim-multiple"
              type="range"
              min={2.8}
              max={5.5}
              step={0.1}
              value={multiple}
              onChange={(e) => setMultiple(Number(e.target.value))}
            />
          </div>
        </div>

        <dl className="scale-kpis" aria-live="polite">
          <div>
            <dt>Year-5 valuation</dt>
            <dd data-sim-valuation="">{formatZarMillions(final.valuation)}</dd>
          </div>
          <div>
            <dt>Year-5 ARR</dt>
            <dd>{formatZarMillions(final.arr)}</dd>
          </div>
          <div>
            <dt>Revenue CAGR</dt>
            <dd>{cagr}% YoY</dd>
          </div>
          <div>
            <dt>Cumulative learners</dt>
            <dd>{cumulativeLearners.toLocaleString("en-ZA")}</dd>
          </div>
          <div className="scale-kpi-wide">
            <dt>Frugal scalability unit cost decay</dt>
            <dd>
              {formatZarWhole(points[0].costPerLearner)} → {formatZarWhole(final.costPerLearner)} / learner
            </dd>
          </div>
        </dl>
      </div>

      <figure className="diagram-frame growth-diagram">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-labelledby="growth-chart-title growth-chart-desc"
        >
          <title id="growth-chart-title">
            LurniqHub five-year exponential growth and valuation trajectory plate LH-04
          </title>
          <desc id="growth-chart-desc">
            Annotated blueprint graph plotting Year 1 through Year 5 implied valuation in South African Rand against the R5M to R7M fallback floor and R10M to R20M target exit corridor.
          </desc>

          {/* Threshold bands */}
          <rect
            className="band-floor"
            x={padLeft}
            y={yFloorHigh}
            width={plotW}
            height={Math.max(4, yFloorLow - yFloorHigh)}
          />
          <rect
            className="band-target"
            x={padLeft}
            y={yTargetHigh}
            width={plotW}
            height={Math.max(6, yTargetLow - yTargetHigh)}
          />

          {/* Grid axes */}
          <g className="growth-grid" aria-hidden="true">
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const y = padTop + plotH * t;
              const labelVal = maxVal * (1 - t);
              return (
                <g key={t}>
                  <line x1={padLeft} y1={y} x2={width - padRight} y2={y} />
                  <text className="axis-label" x={padLeft - 12} y={y + 4} textAnchor="end">
                    {formatZarMillions(labelVal)}
                  </text>
                </g>
              );
            })}
            <line x1={padLeft} y1={padTop} x2={padLeft} y2={padTop + plotH} />
            <line x1={padLeft} y1={padTop + plotH} x2={width - padRight} y2={padTop + plotH} />
          </g>

          {/* Band callouts */}
          <text className="band-label" x={padLeft + 8} y={yTargetHigh + 14}>
            TARGET ZONE · R10M–R20M
          </text>
          <text className="band-label floor-label" x={padLeft + 8} y={yFloorLow - 6}>
            FALLBACK FLOOR · R5M–R7M
          </text>

          {/* Exponential curve */}
          <path className="growth-curve" d={pathD} />

          {/* Data points */}
          {points.map((point, idx) => {
            const x = xFor(idx);
            const y = yFor(point.valuation);
            return (
              <g key={point.year} className="growth-node">
                <line
                  className="drop-guide"
                  x1={x}
                  y1={y}
                  x2={x}
                  y2={padTop + plotH}
                />
                <circle cx={x} cy={y} r={idx === 4 ? 7.5 : 5.5} />
                <text className="point-val" x={x} y={y - 14} textAnchor="middle">
                  {formatZarMillions(point.valuation)}
                </text>
                <text className="axis-year" x={x} y={padTop + plotH + 22} textAnchor="middle">
                  {point.year}
                </text>
                <text className="axis-sites" x={x} y={padTop + plotH + 38} textAnchor="middle">
                  {point.sites} SITES
                </text>
              </g>
            );
          })}

          {/* Patent title block */}
          <g className="title-block">
            <rect x={36} y={height - 54} width={width - 72} height={38} />
            <text x={52} y={height - 30} className="block-title">
              EXPONENTIAL SCALE PROJECTION / {zoneStatus}
            </text>
            <text x={width - 148} y={height - 30}>
              LH-04 / REV. 01
            </text>
          </g>
        </svg>
      </figure>
    </div>
  );
}
