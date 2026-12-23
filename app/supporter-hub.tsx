"use client";

import { useState, type FormEvent } from "react";

type TrackId = "follow" | "invest" | "school" | "research";

const TRACKS: Record<
  TrackId,
  {
    code: string;
    label: string;
    blurb: string;
    orgLabel: string;
    orgPlaceholder: string;
    notesPlaceholder: string;
    submitLabel: string;
  }
> = {
  follow: {
    code: "01",
    label: "Follow & Support",
    blurb: "Track live deployments, field milestones, and the build-in-public path from Lusikisiki onward.",
    orgLabel: "Role / affiliation (optional)",
    orgPlaceholder: "e.g. Educator, Engineer, Supporter",
    notesPlaceholder: "Optional note on why you're backing LurniqHub's mission.",
    submitLabel: "Join the mission ledger ↗",
  },
  invest: {
    code: "02",
    label: "Fund or Acquire",
    blurb: "Request the unit-economics brief, R5M–R7M floor vs. R10M–R20M scale model, and pilot verification dossier.",
    orgLabel: "Fund / institution / company",
    orgPlaceholder: "e.g. Seed fund, CSI desk, strategic acquirer",
    notesPlaceholder: "Share ticket size, grant focus, or acquisition timeline.",
    submitLabel: "Request investor brief ↗",
  },
  school: {
    code: "03",
    label: "Partner School",
    blurb: "Bring the solar-powered 10-node classroom mesh and offline STCW curriculum library to your school or TVET hub.",
    orgLabel: "School / TVET / district name",
    orgPlaceholder: "e.g. Coastal Secondary School, Port St Johns",
    notesPlaceholder: "Approximate learner count, grid reliability, and connectivity conditions.",
    submitLabel: "Register school interest ↗",
  },
  research: {
    code: "04",
    label: "Research & STCW",
    blurb: "Collaborate on the Frugal Scalability Paradox MCom research, SAMSA/STCW alignment, or open telemetry.",
    orgLabel: "University / agency",
    orgPlaceholder: "e.g. Maritime studies department, DEDEAT, DTIC",
    notesPlaceholder: "Describe the research, validation, or policy thread you want to explore.",
    submitLabel: "Open research thread ↗",
  },
};

type Receipt = {
  refCode: string;
  track: TrackId;
  name: string;
  storageSource: "d1" | "memory";
};

export default function SupporterHub() {
  const [track, setTrack] = useState<TrackId>("follow");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [region, setRegion] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const active = TRACKS[track];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          track,
          name,
          email,
          organization,
          region,
          notes,
        }),
      });
      const data = (await response.json()) as {
        receipt?: Receipt;
        counts?: { communityBackers: number; partnerInquiries: number };
        error?: string;
      };
      if (!response.ok || !data.receipt) {
        setError(data.error ?? "Unable to log submission right now.");
        return;
      }
      setReceipt(data.receipt);
      setName("");
      setEmail("");
      setOrganization("");
      setRegion("");
      setNotes("");
      if (data.counts) {
        window.dispatchEvent(
          new CustomEvent("lurniqhub:supporters-updated", { detail: data.counts }),
        );
      }
    } catch {
      setError("Network error while logging submission.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="supporter-hub">
      <div className="track-tabs" role="tablist" aria-label="Engagement tracks">
        {(Object.keys(TRACKS) as TrackId[]).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={track === key}
            onClick={() => {
              setTrack(key);
              setReceipt(null);
              setError(null);
            }}
          >
            <span>{TRACKS[key].code}</span>
            {TRACKS[key].label}
          </button>
        ))}
      </div>

      <div className="hub-panel">
        <p className="hub-blurb">{active.blurb}</p>

        {receipt ? (
          <div className="hub-receipt" role="status">
            <p className="eyebrow">Transmission logged · {receipt.storageSource.toUpperCase()}</p>
            <strong data-receipt-code="">{receipt.refCode}</strong>
            <p>
              Thank you, {receipt.name}. Your <em>{TRACKS[receipt.track].label}</em> signal has been
              recorded on the LurniqHub ledger.
            </p>
            <button
              type="button"
              className="hub-reset"
              onClick={() => setReceipt(null)}
            >
              Send another transmission +
            </button>
          </div>
        ) : (
          <form className="hub-form" onSubmit={handleSubmit}>
            <div className="hub-grid">
              <label>
                <span>Full name *</span>
                <input
                  id="hub-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <label>
                <span>Email address *</span>
                <input
                  id="hub-email"
                  type="email"
                  required
                  maxLength={160}
                  placeholder="you@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <label>
                <span>{active.orgLabel}</span>
                <input
                  id="hub-org"
                  type="text"
                  maxLength={120}
                  placeholder={active.orgPlaceholder}
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                />
              </label>
              <label>
                <span>Province / country</span>
                <input
                  id="hub-region"
                  type="text"
                  maxLength={100}
                  placeholder="e.g. Eastern Cape, South Africa"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                />
              </label>
              <label className="hub-span-2">
                <span>Notes</span>
                <textarea
                  id="hub-notes"
                  rows={3}
                  maxLength={800}
                  placeholder={active.notesPlaceholder}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </label>
            </div>
            {error && <p className="hub-error" role="alert">{error}</p>}
            <div className="hub-actions">
              <button type="submit" className="primary-cta" disabled={submitting}>
                {submitting ? "Logging signal..." : active.submitLabel}
              </button>
              <a className="hub-mailto" href="mailto:hello@lurniqhub.tech">
                Or email hello@lurniqhub.tech directly ↗
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
