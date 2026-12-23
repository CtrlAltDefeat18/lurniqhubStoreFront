import AssemblyExplorer from "./assembly-explorer";
import BridgeSimPreview from "./bridge-sim-preview";
import GrowthSimulator from "./growth-simulator";
import NetworkInspector, { type MeshEdge, type MeshNode } from "./network-inspector";
import SupporterHub from "./supporter-hub";
import { FieldDispatchLedger, LiveTelemetryStrip } from "./telemetry-ledger";

const strokeProps = {
  vectorEffect: "non-scaling-stroke" as const,
  "data-trace": "",
};

type ScrollHeadingProps = {
  id: string;
  level: 1 | 2;
  lines: Array<{ text: string; accent?: string }>;
};

function ScrollHeading({ id, level, lines }: ScrollHeadingProps) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <Heading id={id} data-scroll-heading="" aria-label={lines.map((line) => line.text).join(" ")}>
      {lines.map((line) => {
        const accentStart = line.accent ? line.text.indexOf(line.accent) : -1;
        const accentEnd = accentStart + (line.accent?.length ?? 0);
        const words = line.text.split(" ");
        let cursor = 0;

        return (
          <span className="scroll-heading-line" aria-hidden="true" key={line.text}>
            {words.map((word, wordIndex) => {
              const wordStart = cursor;
              cursor += word.length + 1;
              return (
                <span className="scroll-heading-word-wrap" key={`${word}-${wordIndex}`}>
                  <span className="scroll-heading-word">
                    {Array.from(word).map((character, charIndex) => {
                      const absoluteIndex = wordStart + charIndex;
                      const isAccent =
                        accentStart >= 0 &&
                        absoluteIndex >= accentStart &&
                        absoluteIndex < accentEnd;
                      return (
                        <span
                          className={
                            isAccent
                              ? "scroll-heading-char accent-char"
                              : "scroll-heading-char"
                          }
                          data-copy-char=""
                          key={`${character}-${charIndex}`}
                        >
                          {character}
                        </span>
                      );
                    })}
                  </span>
                  {wordIndex < words.length - 1 ? " " : null}
                </span>
              );
            })}
          </span>
        );
      })}
    </Heading>
  );
}

function HeroInstrument() {
  return (
    <figure className="diagram-frame hero-diagram">
      <svg
        viewBox="0 0 760 860"
        role="img"
        aria-labelledby="instrument-title instrument-desc"
      >
        <title id="instrument-title">Annotated nautical observation instrument</title>
        <desc id="instrument-desc">
          A patent-poster drawing of a sextant-like navigation instrument with a
          graduated arc, index arm, sight vane, horizon mirror and reference labels.
        </desc>
        <g className="patent-grid" aria-hidden="true">
          <path d="M40 80H720M40 170H720M40 260H720M40 350H720M40 440H720M40 530H720M40 620H720" />
          <path d="M130 40V700M220 40V700M310 40V700M400 40V700M490 40V700M580 40V700M670 40V700" />
        </g>
        <g className="technical-lines">
          <path {...strokeProps} d="M184 541A258 258 0 0 1 560 168" />
          <path {...strokeProps} d="M205 525A232 232 0 0 1 545 188" />
          <path {...strokeProps} d="M226 509A205 205 0 0 1 527 209" />
          <path {...strokeProps} d="M184 541L560 168L406 523Z" />
          <path {...strokeProps} d="M406 523L370 330L560 168" />
          <path {...strokeProps} d="M370 330L255 240" />
          <path {...strokeProps} d="M255 240L282 205L397 295L370 330Z" />
          <path {...strokeProps} d="M397 295L423 260L580 382L554 416Z" />
          <path {...strokeProps} d="M554 416L580 382L612 407L586 440Z" />
          <circle {...strokeProps} cx="406" cy="523" r="22" />
          <circle {...strokeProps} cx="406" cy="523" r="8" />
          <circle {...strokeProps} cx="370" cy="330" r="12" />
          <rect {...strokeProps} x="344" y="294" width="52" height="70" rx="3" />
          <path {...strokeProps} d="M352 305L388 352M388 305L352 352" />
          <path {...strokeProps} d="M184 541L162 574L188 588L214 550" />
          <path {...strokeProps} d="M406 523L417 594L444 594L432 514" />
          <path {...strokeProps} d="M238 493L248 503M266 456L276 466M302 415L312 425M342 377L352 387M459 261L469 271M501 221L511 231" />
          <path {...strokeProps} d="M189 568L232 585L221 614L178 596Z" />
          <path {...strokeProps} d="M417 594H444V632H417Z" />
          <path {...strokeProps} d="M274 224L234 193M580 382L635 336M370 330L148 315M406 523L604 550M205 525L120 600" />
          <path {...strokeProps} d="M234 193H116M635 336H704M148 315H62M604 550H710M120 600H54" />
        </g>
        <g className="diagram-labels" data-diagram-labels="">
          <text x="66" y="186"><tspan>01</tspan> SIGHT VANE</text>
          <text x="638" y="329"><tspan>02</tspan> TELESCOPE</text>
          <text x="66" y="306"><tspan>03</tspan> HORIZON MIRROR</text>
          <text x="610" y="542"><tspan>04</tspan> INDEX ARM</text>
          <text x="58" y="593"><tspan>05</tspan> GRADUATED ARC</text>
          <text x="380" y="154" className="figure-label">FIG. 01</text>
        </g>
        <g className="title-block" data-diagram-labels="">
          <rect x="40" y="728" width="680" height="94" />
          <path d="M520 728V822M622 728V822M40 776H720" />
          <text x="58" y="760" className="block-title">NAUTICAL OBSERVATION APPARATUS</text>
          <text x="58" y="800">LURNIQHUB TECHNICAL SERIES / GRIT</text>
          <text x="540" y="760">PLATE</text>
          <text x="540" y="800">LH-01</text>
          <text x="640" y="760">REV.</text>
          <text x="640" y="800">03</text>
        </g>
      </svg>
    </figure>
  );
}

function AssemblyDiagram({ idSuffix = "" }: { idSuffix?: string }) {
  const titleId = `assembly-figure-title${idSuffix}`;
  const descId = `assembly-figure-desc${idSuffix}`;
  return (
    <figure className="diagram-frame assembly-diagram">
      <svg viewBox="0 0 820 650" role="img" aria-labelledby={`${titleId} ${descId}`}>
        <title id={titleId}>Exploded diagram of the LurniqHub rugged Raspberry Pi field unit</title>
        <desc id={descId}>
          Three separated layers show the solar and battery module, the Raspberry
          Pi compute and mesh radio board, and the rugged case with onboard
          storage, aligned along a central assembly axis.
        </desc>
        <g className="assembly-axis" aria-hidden="true">
          <path d="M410 80V574" />
          <path d="M399 96L410 80L421 96M399 558L410 574L421 558" />
        </g>

        {/* 01 — SOLAR + BATTERY */}
        <g className="exploded-layer layer-solar" data-layer="solar">
          <rect x="240" y="55" width="340" height="100" fill="transparent" />
          <path {...strokeProps} d="M250 90H570V145H250Z" />
          <path {...strokeProps} d="M270 98V137M310 98V137M350 98V137M390 98V137M430 98V137M470 98V137M510 98V137M550 98V137" />
          <path {...strokeProps} d="M257 112H273V134H257Z M265 112V98" />
          <path {...strokeProps} d="M468 105H563V137H468Z M505 100H525V105H525Z" />
          <circle {...strokeProps} cx="262" cy="100" r="3.5" />
          <circle {...strokeProps} cx="558" cy="100" r="3.5" />
          <circle {...strokeProps} cx="262" cy="135" r="3.5" />
          <circle {...strokeProps} cx="558" cy="135" r="3.5" />
          <text x="472" y="126" fontSize="9">+</text>
          <text x="548" y="126" fontSize="9">−</text>
          <path {...strokeProps} d="M250 98L154 68H74" />
          <path {...strokeProps} d="M570 98L642 68H752" />
          <g data-layer-label="">
            <text x="74" y="58"><tspan>01</tspan> SOLAR + BATTERY MODULE</text>
            <text x="642" y="58">12V / RESILIENT INPUT</text>
          </g>
        </g>

        {/* 02 — RASPBERRY PI COMPUTE + RADIO */}
        <g className="exploded-layer layer-mesh" data-layer="mesh">
          <rect x="220" y="235" width="380" height="95" fill="transparent" />
          <path {...strokeProps} d="M230 255H590V320H230Z" />
          <path {...strokeProps} d="M370 270H450V315H370Z" />
          <path {...strokeProps} d="M378 258V270M392 258V270M406 258V270M420 258V270M434 258V270M448 258V270" />
          <path {...strokeProps} d="M245 255V246M256 255V246M267 255V246M278 255V246M289 255V246M300 255V246M311 255V246M322 255V246M333 255V246M344 255V246" />
          <path {...strokeProps} d="M590 275H604V289H590Z" />
          <path {...strokeProps} d="M590 296H604V310H590Z" />
          <circle {...strokeProps} cx="240" cy="263" r="4" />
          <circle {...strokeProps} cx="580" cy="263" r="4" />
          <circle {...strokeProps} cx="240" cy="312" r="4" />
          <circle {...strokeProps} cx="580" cy="312" r="4" />
          <path {...strokeProps} d="M235 250A15 15 0 0 1 265 250" />
          <path {...strokeProps} d="M240 250A10 10 0 0 1 260 250" />
          <path {...strokeProps} d="M230 270L135 235H62" />
          <path {...strokeProps} d="M590 270L655 235H760" />
          <g data-layer-label="">
            <text x="62" y="225"><tspan>02</tspan> RASPBERRY PI COMPUTE</text>
            <text x="655" y="225">MESH RADIO / ROUTING</text>
          </g>
        </g>

        {/* 03 — RUGGED CASE + STORAGE */}
        <g className="exploded-layer layer-content" data-layer="content">
          <rect x="260" y="410" width="300" height="100" fill="transparent" />
          <path {...strokeProps} d="M290 430H530L550 452V480L530 500H290L270 480V452Z" />
          <path {...strokeProps} d="M340 438V446M360 438V446M380 438V446M400 438V446M420 438V446M440 438V446M460 438V446" />
          <path {...strokeProps} d="M300 480H330V492H300Z" />
          <path {...strokeProps} d="M480 480H510V492H480Z" />
          <path {...strokeProps} d="M390 460H422V480H398L390 472Z" />
          <circle {...strokeProps} cx="296" cy="436" r="4" />
          <circle {...strokeProps} cx="524" cy="436" r="4" />
          <circle {...strokeProps} cx="296" cy="494" r="4" />
          <circle {...strokeProps} cx="524" cy="494" r="4" />
          <path {...strokeProps} d="M270 452L160 415H70" />
          <path {...strokeProps} d="M550 452L640 415H752" />
          <g data-layer-label="">
            <text x="70" y="405"><tspan>03</tspan> RUGGED CASE + STORAGE</text>
            <text x="640" y="405">SD/SSD — OFFLINE CONTENT</text>
          </g>
        </g>

        <g className="title-block assembly-title-block" data-diagram-labels="">
          <rect x="54" y="592" width="712" height="42" />
          <text x="70" y="618" className="block-title">RUGGED FIELD UNIT — EXPLODED ASSEMBLY / LH-02</text>
          <text x="628" y="618">FIG. 02 / REV. 04</text>
        </g>
      </svg>
    </figure>
  );
}

const nodes: MeshNode[] = [
  { id: "Pi-1", role: "Controller", x: 400, y: 94, className: "controller", location: "Staffroom hub", battery: "12.8V · 98%", cache: "256 GB STCW master", devices: 12, peers: ["Pi-2", "Pi-3"] },
  { id: "Pi-2", role: "Router", x: 245, y: 235, className: "router", location: "Corridor west", battery: "12.7V · 94%", cache: "128 GB relay mirror", devices: 8, peers: ["Pi-1", "Pi-4", "Pi-5", "Pi-6", "Pi-10"] },
  { id: "Pi-3", role: "Router", x: 555, y: 235, className: "router", location: "Corridor east", battery: "12.7V · 95%", cache: "128 GB relay mirror", devices: 9, peers: ["Pi-1", "Pi-7", "Pi-8", "Pi-9", "Pi-10"] },
  { id: "Pi-4", role: "End Node", x: 105, y: 410, className: "end-node", location: "Classroom 01", battery: "12.6V · 91%", cache: "64 GB course cache", devices: 28, peers: ["Pi-2"] },
  { id: "Pi-5", role: "End Node", x: 225, y: 485, className: "end-node", location: "Classroom 02", battery: "12.6V · 89%", cache: "64 GB course cache", devices: 24, peers: ["Pi-2"] },
  { id: "Pi-6", role: "End Node", x: 335, y: 410, className: "end-node", location: "Classroom 03", battery: "12.6V · 92%", cache: "64 GB course cache", devices: 26, peers: ["Pi-2"] },
  { id: "Pi-7", role: "End Node", x: 465, y: 410, className: "end-node", location: "Classroom 04", battery: "12.6V · 93%", cache: "64 GB course cache", devices: 22, peers: ["Pi-3"] },
  { id: "Pi-8", role: "End Node", x: 575, y: 485, className: "end-node", location: "Classroom 05", battery: "12.6V · 90%", cache: "64 GB course cache", devices: 25, peers: ["Pi-3"] },
  { id: "Pi-9", role: "End Node", x: 695, y: 410, className: "end-node", location: "School hall", battery: "12.6V · 96%", cache: "64 GB sim & video", devices: 36, peers: ["Pi-3"] },
  { id: "Pi-10", role: "End Node", x: 400, y: 555, className: "end-node", location: "Shared lab bay", battery: "12.7V · 94%", cache: "64 GB dual-uplink", devices: 18, peers: ["Pi-2", "Pi-3"] },
];

const edges: MeshEdge[] = [
  [400, 118, 245, 211, "Pi-1", "Pi-2"],
  [400, 118, 555, 211, "Pi-1", "Pi-3"],
  [245, 259, 105, 386, "Pi-2", "Pi-4"],
  [245, 259, 225, 461, "Pi-2", "Pi-5"],
  [245, 259, 335, 386, "Pi-2", "Pi-6"],
  [555, 259, 465, 386, "Pi-3", "Pi-7"],
  [555, 259, 575, 461, "Pi-3", "Pi-8"],
  [555, 259, 695, 386, "Pi-3", "Pi-9"],
  [245, 259, 400, 531, "Pi-2", "Pi-10"],
  [555, 259, 400, 531, "Pi-3", "Pi-10"],
];

export default function StorefrontClient() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="LurniqHub home">Lurniq<span>Hub</span></a>
        <nav aria-label="Primary navigation">
          <a href="#paradox">Paradox</a>
          <a href="#assembly">System</a>
          <a href="#simulation">Simulation</a>
          <a href="#traction">Traction</a>
          <a href="#scale">Scale</a>
          <a href="#network">Signal</a>
          <a href="#founders">Founders</a>
          <a className="nav-cta" href="#contact">Partner / Follow</a>
        </nav>
      </header>

      <main id="main-content">
        <section className="hero section-shell" id="top" aria-labelledby="hero-title">
          <div className="section-index">01 / GRIT</div>
          <div className="hero-stage">
            <div className="hero-copy">
              <p className="eyebrow">Wild Coast, South Africa — Offline-first</p>
              <ScrollHeading
                id="hero-title"
                level={1}
                lines={[
                  { text: "Training built here.", accent: "here." },
                  { text: "Standards recognised everywhere." },
                ]}
              />
              <p className="hero-intro">
                Solar-powered, STCW-aligned maritime learning delivered through a
                classroom-scale Raspberry Pi mesh network — scaling from Lusikisiki
                to a national coastal infrastructure platform.
              </p>
              <div className="hero-actions">
                <a className="primary-cta hero-cta" href="#scale">Model the R10M–R20M scale <span aria-hidden="true">↗</span></a>
                <a className="text-link" href="#simulation">Try the 22W bridge sim <span aria-hidden="true">↓</span></a>
              </div>
            </div>
            <HeroInstrument />
          </div>
          <LiveTelemetryStrip />
        </section>

        <section className="paradox section-shell content-section" id="paradox" aria-labelledby="paradox-title">
          <div className="section-index">02 / THE PARADOX</div>
          <div className="content-card wide-card">
            <p className="eyebrow">One immovable rule</p>
            <ScrollHeading id="paradox-title" level={2} lines={[{ text: "The Paradox" }]} />
            <div className="paradox-grid">
              <p className="lead-copy">
                Maritime certification is global. A certificate earned in a rural
                Eastern Cape classroom has to mean exactly what the same certificate
                means anywhere else in the world.
              </p>
              <div className="body-copy">
                <p>
                  But learners who need that training most are often furthest from it.
                  Simulation equipment, stable connectivity and specialist instructors
                  rarely exist in the communities that need them most.
                </p>
                <p className="pull-quote">Delivery has to be radically local. Standards cannot be.</p>
                <p>
                  LurniqHub keeps a standardised, STCW-aligned core, then adapts delivery
                  to the school in front of it: solar where the grid is unreliable,
                  offline-first content where connectivity is thin, and a mesh network
                  that serves a classroom without assuming a data centre.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="assembly section-shell content-section" id="assembly" aria-labelledby="assembly-title">
          <div className="section-index">03 / ASSEMBLY</div>
          <div className="assembly-runway reading-runway">
            <div className="assembly-stage reading-stage">
              <div className="assembly-heading">
                <p className="eyebrow">How it works</p>
                <ScrollHeading
                  id="assembly-title"
                  level={2}
                  lines={[
                    { text: "A classroom-scale" },
                    { text: "system.", accent: "system." },
                  ]}
                />
                <p>
                  Built on personal modular server hardware first, then deployed as
                  site-local solar appliances that run offline and sync opportunistically
                  through Azure South Africa North and Cloudflare.
                </p>
                <AssemblyExplorer><AssemblyDiagram idSuffix="-explorer" /></AssemblyExplorer>
              </div>
              <AssemblyDiagram />
            </div>
          </div>
          <div className="system-list" aria-label="LurniqHub system layers">
            <article><span>01</span><h3>Solar &amp; modular hardware</h3><p>Personal lab server evolves into a 22 W site-local appliance built for intermittent grids.</p></article>
            <article><span>02</span><h3>Raspberry Pi mesh</h3><p>Low-power nodes run full Simulation-Based Learning locally without discrete GPU rigs.</p></article>
            <article><span>03</span><h3>As-and-when hybrid sync</h3><p>Offline-first classroom data syncs opportunistically via Azure SA-North &amp; Cloudflare.</p></article>
          </div>
        </section>

        <section className="simulation section-shell content-section" id="simulation" aria-labelledby="simulation-title">
          <div className="section-index">04 / SIMULATION</div>
          <div className="sim-header">
            <p className="eyebrow">Low-power maritime SBL · challenging GPU-heavy legacy rigs</p>
            <ScrollHeading
              id="simulation-title"
              level={2}
              lines={[
                { text: "Standard ship simulation." },
                { text: "22 watts. Zero bloat.", accent: "22 watts." },
              ]}
            />
          </div>
          <BridgeSimPreview />
        </section>

        <section className="traction section-shell content-section dark-section" id="traction" aria-labelledby="traction-title">
          <div className="section-index">05 / TRACTION</div>
          <div className="traction-layout">
            <div className="traction-sticky">
              <p className="eyebrow">Evidence, not aspiration</p>
              <ScrollHeading
                id="traction-title"
                level={2}
                lines={[
                  { text: "Built from the" },
                  { text: "field outward.", accent: "field" },
                ]}
              />
              <p className="traction-summary">
                Live build-in-public progress ledger backed by Cloudflare D1 with a
                store-and-forward sync socket for personal tinkering hardware, on-site
                modular appliances, and Azure South Africa North relays.
              </p>
            </div>
            <FieldDispatchLedger />
          </div>
        </section>

        <section className="scale section-shell content-section" id="scale" aria-labelledby="scale-title">
          <div className="section-index">06 / SCALE &amp; VALUATION</div>
          <div className="scale-header">
            <p className="eyebrow">Exponential economics · R5M–R7M floor to R10M–R20M+ target</p>
            <ScrollHeading
              id="scale-title"
              level={2}
              lines={[
                { text: "Frugal unit economics." },
                { text: "Exponential scale.", accent: "Exponential" },
              ]}
            />
          </div>
          <GrowthSimulator />
        </section>

        <section className="network section-shell content-section reading-runway" id="network" aria-labelledby="network-title">
          <div className="section-index">07 / SIGNAL</div>
          <div className="network-stage reading-stage">
            <div className="network-copy">
              <p className="eyebrow">The network is the product truth</p>
              <ScrollHeading
                id="network-title"
                level={2}
                lines={[
                  { text: "One room. Many nodes." },
                  { text: "No data centre.", accent: "No" },
                ]}
              />
              <p>
                The signal is literal: a low-power Raspberry Pi mesh that lets devices
                find learning content locally. The same architecture can travel to the
                next school without pretending every school is the same.
              </p>
              <p className="topology-map">
                <span>Role map</span> Pi-1 controller / Pi-2–Pi-3 routers / Pi-4–Pi-10 end nodes
              </p>
              <dl className="signal-specs">
                <div><dt>Core</dt><dd>STCW-aligned</dd></div>
                <div><dt>Delivery</dt><dd>Offline-first</dd></div>
                <div><dt>Power</dt><dd>Solar-ready</dd></div>
              </dl>
            </div>
            <NetworkInspector nodes={nodes} edges={edges} />
          </div>
        </section>

        <section className="founders section-shell content-section" id="founders" aria-labelledby="founders-title">
          <div className="section-index">08 / FOUNDERS</div>
          <div className="founders-intro">
            <p className="eyebrow">Co-founded in the Eastern Cape</p>
            <ScrollHeading id="founders-title" level={2} lines={[{ text: "Aphelele + Siya", accent: "+" }]} />
            <p className="lead-copy">Building at the intersection of maritime education, frugal systems and field-led research.</p>
          </div>
          <div className="founder-list">
            <article><span>AM</span><div><p className="eyebrow">Co-founder</p><h3>Aphelele Mjobo</h3><p>The work starts with a practical question: how can the most remote classroom meet the same threshold as the best-connected one?</p></div></article>
            <article><span>SY</span><div><p className="eyebrow">Co-founder</p><h3>Siya</h3><p>Co-building the field model that turns a standardised maritime learning core into infrastructure a real school can use.</p></div></article>
          </div>
        </section>

        <section className="contact section-shell content-section" id="contact" aria-labelledby="contact-title">
          <div className="section-index">09 / MAKE CONTACT</div>
          <div className="contact-inner">
            <p className="eyebrow">Partner — Fund — Follow</p>
            <ScrollHeading
              id="contact-title"
              level={2}
              lines={[
                { text: "Help the signal reach" },
                { text: "the next classroom.", accent: "next" },
              ]}
            />
            <p>
              We are speaking with funders, strategic acquirers, partner schools,
              public-sector stakeholders and research collaborators who believe geography
              should not decide the standard of a learner&apos;s future.
            </p>
            <SupporterHub />
          </div>
          <footer>
            <a href="https://lurniqhub.tech">lurniqhub.tech</a>
            <p>Offline-first by design. Global-standard by intent.</p>
            <p>Eastern Cape — South Africa</p>
          </footer>
        </section>
      </main>
    </>
  );
}
