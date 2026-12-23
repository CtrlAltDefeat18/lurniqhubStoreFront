"use client";

import { useState } from "react";

export type MeshNode = {
  id: string;
  role: "Controller" | "Router" | "End Node";
  x: number;
  y: number;
  className: string;
  location: string;
  battery: string;
  cache: string;
  devices: number;
  peers: string[];
};

export type MeshEdge = [number, number, number, number, string, string];

export default function NetworkInspector({
  nodes,
  edges,
}: {
  nodes: MeshNode[];
  edges: MeshEdge[];
}) {
  const [selectedId, setSelectedId] = useState<string>("Pi-1");
  const [outageMode, setOutageMode] = useState(false);

  const selected = nodes.find((node) => node.id === selectedId) ?? nodes[0];

  return (
    <div className="network-inspector-wrap">
      <div className="network-toolbar">
        <button
          type="button"
          className={`outage-toggle ${outageMode ? "is-active" : ""}`}
          onClick={() => setOutageMode((prev) => !prev)}
          aria-pressed={outageMode}
        >
          {outageMode
            ? "Restore grid & backhaul"
            : "Simulate grid & internet outage"}
        </button>
        <span className={`network-status ${outageMode ? "is-autonomous" : ""}`} role="status">
          {outageMode
            ? "GRID: CUT · WAN: OFFLINE → SOLAR MESH AUTONOMOUS (0 DROPPED)"
            : "ARCHITECTURE SIMULATION · SELECT ANY NODE PI-1 TO PI-10"}
        </span>
      </div>

      <figure className={`diagram-frame network-diagram ${outageMode ? "outage-active" : ""}`}>
        <svg viewBox="0 0 800 680" role="img" aria-labelledby="network-figure-title network-figure-desc">
          <title id="network-figure-title">LurniqHub Pi-1 through Pi-10 mesh topology across a school building</title>
          <desc id="network-figure-desc">
            A generic single-block school floor plan showing a staffroom, corridor
            and five classrooms, with Pi-1 as controller, Pi-2 and Pi-3 as corridor
            routers, and Pi-4 through Pi-10 as classroom and hall end nodes.
          </desc>

          <g className="floorplan-walls" aria-hidden="true">
            <path d="M50 50H750M750 50V600M750 600H50M50 600V235M50 200V50" />
            <path d="M50 165H390M410 165H750" />
            <path d="M50 270H100M140 270H225M265 270H345M385 270H460M500 270H600M680 270H750" />
            <path d="M190 270V600M300 270V600M430 270V600M530 270V600" />
          </g>
          <g className="floorplan-doors" aria-hidden="true">
            <path d="M50 200A35 35 0 0 1 85 235" />
            <path d="M390 165A20 20 0 0 0 410 145" />
          </g>
          <g className="floorplan-labels" aria-hidden="true">
            <text className="floorplan-label" x="360" y="112">STAFFROOM</text>
            <text className="floorplan-label" x="358" y="222">CORRIDOR</text>
            <text className="floorplan-label" x="95" y="290">CLASSROOM</text>
            <text className="floorplan-label" x="217" y="290">CLASSROOM</text>
            <text className="floorplan-label" x="338" y="290">CLASSROOM</text>
            <text className="floorplan-label" x="452" y="290">CLASSROOM</text>
            <text className="floorplan-label" x="618" y="290">HALL</text>
          </g>

          <g className="network-edges" aria-hidden="true">
            {edges.map(([x1, y1, x2, y2, fromId, toId], index) => {
              const isLinked = fromId === selected.id || toId === selected.id;
              return (
                <line
                  key={index}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  data-edge=""
                  className={isLinked || outageMode ? "edge-highlighted" : ""}
                />
              );
            })}
          </g>

          <g className="network-nodes">
            {nodes.map((node, index) => {
              const isSelected = node.id === selected.id;
              return (
                <g
                  key={node.id}
                  className={`network-node ${node.className} ${isSelected ? "is-selected" : ""}`}
                  transform={`translate(${node.x} ${node.y})`}
                  data-node=""
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect ${node.id}, ${node.role} in ${node.location}`}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(node.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedId(node.id);
                    }
                  }}
                >
                  {isSelected && (
                    <circle
                      className="node-selection-ring"
                      r={node.role === "Controller" ? 41 : node.role === "Router" ? 35 : 30}
                    />
                  )}
                  <circle r={node.role === "Controller" ? 34 : node.role === "Router" ? 28 : 23} />
                  <text className="node-id" y="4">{node.id}</text>
                  <text className="node-role" y={node.role === "Controller" ? 55 : 47}>{node.role}</text>
                  <text className="node-ref" x={node.role === "Controller" ? 42 : 34} y="-18">
                    {String(index + 1).padStart(2, "0")}
                  </text>
                </g>
              );
            })}
          </g>

          <g className="network-legend" data-diagram-labels="">
            <rect x="48" y="612" width="704" height="42" />
            <circle className="controller" cx="78" cy="633" r="8" />
            <text x="94" y="637">CONTROLLER</text>
            <circle className="router" cx="280" cy="633" r="8" />
            <text x="296" y="637">ROUTER</text>
            <circle className="end-node" cx="430" cy="633" r="8" />
            <text x="446" y="637">END NODE</text>
            <text x="610" y="637">LH-03 / REV. 04</text>
          </g>
        </svg>
      </figure>

      <article className="node-readout" aria-live="polite">
        <div className="node-readout-head">
          <span>SELECTED NODE</span>
          <strong data-selected-node="">{selected.id} · {selected.role.toUpperCase()}</strong>
          <span>{selected.location}</span>
        </div>
        <dl className="node-readout-grid">
          <div>
            <dt>Power rail</dt>
            <dd>{outageMode ? `${selected.battery} (SOLAR)` : selected.battery}</dd>
          </div>
          <div>
            <dt>Local STCW cache</dt>
            <dd>{selected.cache}</dd>
          </div>
          <div>
            <dt>Active learners</dt>
            <dd>{selected.devices} devices</dd>
          </div>
          <div>
            <dt>Mesh peers</dt>
            <dd>{selected.peers.join(", ")}</dd>
          </div>
        </dl>
      </article>
    </div>
  );
}
