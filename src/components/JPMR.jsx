import { useEffect, useMemo, useRef, useState } from "react";
import { JPMR_FULL, JPMR_SHORT } from "../data/exercises.js";
import { playChime } from "../lib/audio.js";
import Icon from "./Icon.jsx";

function BodyDiagram({ dots = [], phase = "idle" }) {
  return (
    <svg
      className={`jpmr-body is-${phase}`}
      viewBox="0 0 120 260"
      role="img"
      aria-label="Body diagram showing active muscle group"
    >
      {/* Head */}
      <circle cx="60" cy="28" r="16" className="body-shape" />
      {/* Neck */}
      <rect x="54" y="43" width="12" height="12" rx="5" className="body-shape" />
      {/* Torso */}
      <path
        d="M40 58 C40 54 80 54 80 58 L77 128 C77 136 43 136 43 128 Z"
        className="body-shape"
      />
      {/* Left & Right Arms */}
      <path
        d="M39 60 C31 63 26 84 25 108 L22 132 C22 137 30 138 31 132 L34 109 C35 90 38 78 41 72"
        className="body-shape"
      />
      <path
        d="M81 60 C89 63 94 84 95 108 L98 132 C98 137 90 138 89 132 L86 109 C85 90 82 78 79 72"
        className="body-shape"
      />
      {/* Left & Right Legs */}
      <path
        d="M44 132 L41 214 L38 238 C38 244 50 245 51 238 L54 206 L58 140"
        className="body-shape"
      />
      <path
        d="M76 132 L79 214 L82 238 C82 244 70 245 69 238 L66 206 L62 140"
        className="body-shape"
      />

      {/* Glowing active muscle group markers */}
      {dots.map((d, i) => (
        <g key={`${d.x}-${d.y}-${i}`} className="body-glow-group">
          <circle cx={d.x} cy={d.y} r={d.r * 1.55} className="body-halo" />
          <circle cx={d.x} cy={d.y} r={d.r} className="body-dot" />
        </g>
      ))}
    </svg>
  );
}

const PHASES = [
  { key: "tense", label: "Tense gently", secs: 5 },
  { key: "release", label: "Release & melt", secs: 12 },
  { key: "rest", label: "Quiet rest", secs: 3 },
];

export default function JPMR({ onClose, onTalkToKevin }) {
  const [mode, setMode] = useState("short"); // "short" | "full"
  const [longRelease, setLongRelease] = useState(false);
  const [chimeOn, setChimeOn] = useState(true);
  const [stage, setStage] = useState("intro"); // "intro" | "active" | "done"
  const [running, setRunning] = useState(false);
  const [zoneIdx, setZoneIdx] = useState(0);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secsLeft, setSecsLeft] = useState(5);
  const closeRef = useRef(null);

  const zones = mode === "full" ? JPMR_FULL : JPMR_SHORT;
  const phases = useMemo(
    () =>
      PHASES.map((p) =>
        p.key === "release" ? { ...p, secs: longRelease ? 16 : 12 } : p
      ),
    [longRelease]
  );

  const zone = zones[zoneIdx];
  const phase = phases[phaseIdx];
  const totalMins = useMemo(() => {
    const perZone = phases.reduce((sum, p) => sum + p.secs, 0);
    return Math.round((perZone * zones.length) / 60);
  }, [phases, zones.length]);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (stage !== "active" || !running) return;
    if (secsLeft <= 0) {
      if (phaseIdx < phases.length - 1) {
        const nextPhaseIdx = phaseIdx + 1;
        setPhaseIdx(nextPhaseIdx);
        setSecsLeft(phases[nextPhaseIdx].secs);
        if (chimeOn && phases[nextPhaseIdx].key === "release") {
          playChime("release");
        }
      } else if (zoneIdx < zones.length - 1) {
        const nextZone = zoneIdx + 1;
        setZoneIdx(nextZone);
        setPhaseIdx(0);
        setSecsLeft(phases[0].secs);
        if (chimeOn) playChime("tense");
      } else {
        setRunning(false);
        setStage("done");
        if (chimeOn) playChime("done");
      }
      return;
    }
    const timer = window.setTimeout(() => setSecsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [stage, running, secsLeft, phaseIdx, zoneIdx, phases, zones.length, chimeOn]);

  const startSession = () => {
    setZoneIdx(0);
    setPhaseIdx(0);
    setSecsLeft(phases[0].secs);
    setStage("active");
    setRunning(true);
    if (chimeOn) playChime("tense");
  };

  const jumpToZone = (nextIdx) => {
    const clamped = Math.max(0, Math.min(zones.length - 1, nextIdx));
    setZoneIdx(clamped);
    setPhaseIdx(0);
    setSecsLeft(phases[0].secs);
    if (chimeOn && running) playChime("tense");
  };

  const phaseProgress = 1 - secsLeft / Math.max(1, phase.secs);
  const ringCircumference = 2 * Math.PI * 52;
  const ringOffset = ringCircumference * (1 - phaseProgress);
  const overallProgress = ((zoneIdx + phaseIdx / phases.length) / zones.length) * 100;

  return (
    <div className="overlay overlay-sheet" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="modal sheet jpmr-modal" role="dialog" aria-modal="true" aria-labelledby="jpmr-title">
        <div className="sheet-grab" aria-hidden="true" />
        <button ref={closeRef} type="button" className="icon-btn modal-close" onClick={onClose} aria-label="Close JPMR exercise">
          <Icon name="x" />
        </button>

        {stage === "intro" && (
          <div className="jpmr-intro">
            <p className="modal-kicker">JACOBSON'S PROGRESSIVE MUSCLE RELAXATION</p>
            <h2 id="jpmr-title" className="modal-title">Unknot your body, one zone at a time</h2>
            <p className="modal-note">
              Gently tense each muscle group for 5 seconds, then release completely. That contrast teaches your nervous system how deep calm actually feels.
            </p>

            <div className="jpmr-preview">
              <BodyDiagram dots={JPMR_SHORT[0].dots} phase="release" />
              <div className="jpmr-setup">
                <div className="seg seg-full" role="radiogroup" aria-label="Session length">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={mode === "short"}
                    className={`seg-btn ${mode === "short" ? "is-on" : ""}`}
                    onClick={() => setMode("short")}
                  >
                    Short · 8 zones
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={mode === "full"}
                    className={`seg-btn ${mode === "full" ? "is-on" : ""}`}
                    onClick={() => setMode("full")}
                  >
                    Full · 14 zones
                  </button>
                </div>

                <div className="mini-toggles">
                  <button
                    type="button"
                    className={`pill-toggle ${chimeOn ? "is-on" : ""}`}
                    onClick={() => setChimeOn((v) => !v)}
                    aria-pressed={chimeOn}
                  >
                    <Icon name="bell" size={15} /> Soft chimes
                  </button>
                  <button
                    type="button"
                    className={`pill-toggle ${longRelease ? "is-on" : ""}`}
                    onClick={() => setLongRelease((v) => !v)}
                    aria-pressed={longRelease}
                  >
                    <Icon name="clock" size={15} /> {longRelease ? "16s melt" : "12s melt"}
                  </button>
                </div>

                <p className="jpmr-safety">
                  Sit or lie comfortably. Use light tension (60%) — never strain or hold a painful muscle.
                </p>
              </div>
            </div>

            <div className="modal-foot modal-foot-stack">
              <button type="button" className="btn btn-primary btn-wide" onClick={startSession}>
                Begin JPMR · ~{totalMins} min
              </button>
            </div>
          </div>
        )}

        {stage === "active" && (
          <div className="jpmr-active">
            <div className="jpmr-top-meta">
              <span className="modal-kicker">
                ZONE {zoneIdx + 1} OF {zones.length}
              </span>
              <button
                type="button"
                className={`icon-btn sm ${chimeOn ? "is-accent" : ""}`}
                onClick={() => setChimeOn((v) => !v)}
                aria-label={chimeOn ? "Mute transition chimes" : "Enable transition chimes"}
                title={chimeOn ? "Chimes on" : "Chimes off"}
              >
                <Icon name="bell" size={16} />
              </button>
            </div>

            <div className="jpmr-progress-track" aria-hidden="true">
              <div className="jpmr-progress-fill" style={{ width: `${overallProgress}%` }} />
            </div>

            <h2 id="jpmr-title" className="jpmr-zone-title">{zone.label}</h2>

            <div className="jpmr-stage-grid">
              <div className="jpmr-diagram-wrap">
                <BodyDiagram dots={zone.dots} phase={phase.key} />
              </div>

              <div className="jpmr-ring-col">
                <div className={`phase-ring is-${phase.key}`} aria-live="polite">
                  <svg viewBox="0 0 120 120" className="ring-svg" aria-hidden="true">
                    <circle cx="60" cy="60" r="52" className="ring-bg" />
                    <circle
                      cx="60"
                      cy="60"
                      r="52"
                      className="ring-fg"
                      style={{
                        strokeDasharray: ringCircumference,
                        strokeDashoffset: ringOffset,
                      }}
                    />
                  </svg>
                  <div className="ring-center">
                    <span className="ring-count tnum">{secsLeft}</span>
                    <span className="ring-phase">{phase.label}</span>
                  </div>
                </div>

                <div className="phase-pills" aria-hidden="true">
                  {phases.map((p, i) => (
                    <span
                      key={p.key}
                      className={`phase-pill ${i === phaseIdx ? "is-now" : i < phaseIdx ? "is-past" : ""}`}
                    >
                      {p.key}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className={`jpmr-instruction is-${phase.key}`}>
              <p>
                {phase.key === "tense"
                  ? zone.tense
                  : phase.key === "release"
                  ? zone.release
                  : "Breathe normally and simply notice the warm, soft heaviness left behind."}
              </p>
              <small>{zone.tip}</small>
            </div>

            <div className="jpmr-controls">
              <button
                type="button"
                className="btn btn-icon-round"
                onClick={() => jumpToZone(zoneIdx - 1)}
                disabled={zoneIdx === 0}
                aria-label="Previous muscle group"
              >
                <Icon name="left" size={18} />
              </button>
              <button
                type="button"
                className="btn btn-primary jpmr-play-btn"
                onClick={() => setRunning((r) => !r)}
              >
                <Icon name={running ? "pause" : "play"} size={17} />
                {running ? "Pause" : "Resume"}
              </button>
              <button
                type="button"
                className="btn btn-icon-round"
                onClick={() => (zoneIdx < zones.length - 1 ? jumpToZone(zoneIdx + 1) : setStage("done"))}
                aria-label="Next muscle group"
              >
                <Icon name="right" size={18} />
              </button>
            </div>
          </div>
        )}

        {stage === "done" && (
          <div className="exercise-done">
            <div className="done-glow" aria-hidden="true">
              <Icon name="spark" size={30} />
            </div>
            <p className="modal-kicker">SESSION COMPLETE</p>
            <h2 id="jpmr-title" className="modal-title">Let that quiet settle in</h2>
            <p className="modal-note">
              You moved through all {zones.length} muscle groups. Wiggle your fingers and toes softly when you're ready, and take one easy breath.
            </p>
            <div className="modal-foot modal-foot-stack">
              <button
                type="button"
                className="btn btn-primary btn-wide"
                onClick={() => {
                  onClose();
                  onTalkToKevin?.("I just finished a JPMR muscle relaxation session and I feel a bit lighter. Can we chat quietly?");
                }}
              >
                Talk with Kevin
              </button>
              <div className="done-row">
                <button type="button" className="btn" onClick={startSession}>
                  Do another round
                </button>
                <button type="button" className="btn" onClick={onClose}>
                  Back to cafe
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
