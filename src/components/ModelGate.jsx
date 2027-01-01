/** Shows a quiet, calming note only while Kevin is still settling in or needs a gentle retry. */
export default function ModelGate({ kevin, compact = false }) {
  const { phase, load } = kevin;
  if (phase === "ready") return null;

  const busy = phase === "idle" || phase === "checking" || phase === "loading";

  return (
    <div className={`gate gate-calm ${compact ? "gate-compact" : ""}`} role="status" aria-live="polite">
      {busy && (
        <div className="gate-calm-row">
          <span className="calm-pulse" aria-hidden="true" />
          <p className="gate-copy">
            {compact
              ? "Kevin is settling in — you can keep writing."
              : "Kevin is settling in at the table. Feel free to sip something warm or take a slow breath."}
          </p>
        </div>
      )}

      {phase === "error" && (
        <div className="gate-calm-row gate-calm-err">
          <p className="gate-copy">Kevin stepped away for a moment.</p>
          <button type="button" className="btn" onClick={() => load()}>
            Call him back
          </button>
        </div>
      )}
    </div>
  );
}
