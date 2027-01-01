import { useEffect, useRef } from "react";
import Icon from "./Icon.jsx";

const CHANNELS = [
  { key: "rain", label: "Rain on window", icon: "rain", hint: "Gentle afternoon drizzle" },
  { key: "lofi", label: "Warm lo-fi chords", icon: "music", hint: "Slow Rhodes pads" },
  { key: "fire", label: "Fireplace crackle", icon: "flame", hint: "Soft hearth warmth" },
  { key: "cafe", label: "Quiet cafe room", icon: "coffee", hint: "Cozy low rumble" },
];

const PRESETS = [
  { label: "Rainy reading", levels: { rain: 0.65, lofi: 0.35, fire: 0, cafe: 0.15 } },
  { label: "Fireplace nap", levels: { rain: 0.2, lofi: 0, fire: 0.7, cafe: 0 } },
  { label: "Warm cafe", levels: { rain: 0.18, lofi: 0.5, fire: 0.15, cafe: 0.45 } },
  { label: "Silence", levels: { rain: 0, lofi: 0, fire: 0, cafe: 0 } },
];

export default function SoundMixer({ levels, onChange, onClose }) {
  const closeRef = useRef(null);
  const anyPlaying = Object.values(levels).some((v) => v > 0.01);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const setChannel = (key, value) => onChange({ ...levels, [key]: value });

  return (
    <div className="overlay overlay-sheet" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="modal sheet mixer-modal" role="dialog" aria-modal="true" aria-labelledby="mixer-title">
        <div className="sheet-grab" aria-hidden="true" />
        <button ref={closeRef} type="button" className="icon-btn modal-close" onClick={onClose} aria-label="Close sound mixer">
          <Icon name="x" />
        </button>

        <p className="modal-kicker">CAFE SOUNDSCAPE</p>
        <h2 id="mixer-title" className="modal-title">Mix your corner table</h2>
        <p className="modal-note">Gentle sounds synthesized right in your browser — no streaming or data used.</p>

        <div className="preset-row">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              className="mood-chip"
              onClick={() => onChange(p.levels)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="mixer-list">
          {CHANNELS.map((ch) => {
            const val = Math.round((levels[ch.key] || 0) * 100);
            const active = val > 0;
            return (
              <div key={ch.key} className={`mixer-row ${active ? "is-on" : ""}`}>
                <button
                  type="button"
                  className="mixer-icon-btn"
                  onClick={() => setChannel(ch.key, active ? 0 : 0.5)}
                  aria-label={active ? `Mute ${ch.label}` : `Turn on ${ch.label}`}
                >
                  <Icon name={ch.icon} size={19} />
                </button>
                <div className="mixer-body">
                  <div className="mixer-head">
                    <label htmlFor={`mix-${ch.key}`}>{ch.label}</label>
                    <span className="tnum">{val}%</span>
                  </div>
                  <input
                    id={`mix-${ch.key}`}
                    type="range"
                    min="0"
                    max="100"
                    value={val}
                    onChange={(e) => setChannel(ch.key, Number(e.target.value) / 100)}
                  />
                  <small>{ch.hint}</small>
                </div>
              </div>
            );
          })}
        </div>

        <div className="modal-foot">
          <button
            type="button"
            className="btn"
            disabled={!anyPlaying}
            onClick={() => onChange({ rain: 0, lofi: 0, fire: 0, cafe: 0 })}
          >
            Mute all
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </section>
    </div>
  );
}
