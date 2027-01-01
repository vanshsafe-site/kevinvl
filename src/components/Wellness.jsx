import { useEffect, useRef, useState } from "react";
import { JOURNAL_PROMPTS } from "../data/exercises.js";
import { timeLabel } from "../lib/format.js";
import Icon from "./Icon.jsx";

const JOURNAL_ENTRIES_KEY = "kevin-journal-entries-v1";
const JOURNAL_MOODS = ["Calm", "Heavy", "Grateful", "Anxious", "Hopeful", "Tired"];

function loadEntries() {
  try {
    const raw = localStorage.getItem(JOURNAL_ENTRIES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function JournalView({ syncVersion = 0, onJournalChange }) {
  const [draft, setDraft] = useState(() => localStorage.getItem("kevin-journal-draft") || "");
  const [entries, setEntries] = useState(loadEntries);
  const [mood, setMood] = useState("Calm");
  const [promptIdx, setPromptIdx] = useState(() => new Date().getDate() % JOURNAL_PROMPTS.length);
  const [savedToast, setSavedToast] = useState(false);

  // Refresh local UI state after cloud sync hydration.
  useEffect(() => {
    if (syncVersion === 0) return;
    setDraft(localStorage.getItem("kevin-journal-draft") || "");
    setEntries(loadEntries());
  }, [syncVersion]);

  const updateDraft = (value) => {
    setDraft(value);
    localStorage.setItem("kevin-journal-draft", value);
    onJournalChange?.();
  };

  const saveEntry = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    const next = [
      { id: `${Date.now()}`, text: trimmed, mood, ts: Date.now(), prompt: JOURNAL_PROMPTS[promptIdx] },
      ...entries,
    ].slice(0, 40);
    setEntries(next);
    localStorage.setItem(JOURNAL_ENTRIES_KEY, JSON.stringify(next));
    setDraft("");
    localStorage.setItem("kevin-journal-draft", "");
    onJournalChange?.();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const removeEntry = (id) => {
    const next = entries.filter((e) => e.id !== id);
    setEntries(next);
    localStorage.setItem(JOURNAL_ENTRIES_KEY, JSON.stringify(next));
    onJournalChange?.();
  };

  return (
    <section className="journal-page">
      <div className="page-head">
        <p className="eyebrow">Quiet notebook</p>
        <h1>A page for your thoughts</h1>
        <p className="page-lede">
          Synced to your Google account in Supabase and never sent to an external AI server.
        </p>
      </div>

      <div className="prompt-card">
        <div className="prompt-top">
          <span className="modal-kicker">TODAY'S CAFE PROMPT</span>
          <button
            type="button"
            className="icon-btn sm"
            onClick={() => setPromptIdx((i) => (i + 1) % JOURNAL_PROMPTS.length)}
            aria-label="Try another journal prompt"
            title="Another prompt"
          >
            <Icon name="refresh" size={15} />
          </button>
        </div>
        <p className="prompt-text">{JOURNAL_PROMPTS[promptIdx]}</p>
      </div>

      <div className="journal-composer">
        <div className="chip-scroll" role="radiogroup" aria-label="Entry mood">
          {JOURNAL_MOODS.map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mood === m}
              className={`mood-chip ${mood === m ? "is-selected" : ""}`}
              onClick={() => setMood(m)}
            >
              {m}
            </button>
          ))}
        </div>

        <textarea
          className="journal-text"
          value={draft}
          onChange={(e) => updateDraft(e.target.value)}
          placeholder="Write freely — no polish needed…"
          aria-label="Journal entry"
        />

        <div className="journal-actions">
          <span className="journal-status">
            {savedToast ? "Saved to your notebook" : "Auto-saved as draft in this browser"}
          </span>
          <button type="button" className="btn btn-primary" disabled={!draft.trim()} onClick={saveEntry}>
            <Icon name="check" size={16} /> Save page
          </button>
        </div>
      </div>

      {entries.length > 0 && (
        <div className="entries-section">
          <h2 className="section-heading">Saved pages</h2>
          <div className="entries-list">
            {entries.map((entry) => (
              <article key={entry.id} className="entry-card">
                <div className="entry-meta">
                  <span className="entry-badge">{entry.mood}</span>
                  <span className="entry-date">
                    {new Date(entry.ts).toLocaleDateString([], { month: "short", day: "numeric" })} · {timeLabel(entry.ts)}
                  </span>
                  <button
                    type="button"
                    className="icon-btn sm entry-del"
                    onClick={() => removeEntry(entry.id)}
                    aria-label="Delete journal entry"
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </div>
                <p className="entry-body">{entry.text}</p>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

const groundingSteps = [
  { count: 5, sense: "SEE", prompt: "Look slowly around the room and tap five things you can see" },
  { count: 4, sense: "FEEL", prompt: "Notice four textures or sensations resting against your skin" },
  { count: 3, sense: "HEAR", prompt: "Listen gently for three sounds near or far" },
  { count: 2, sense: "SMELL", prompt: "Catch two quiet scents in the air around you" },
  { count: 1, sense: "TASTE", prompt: "Notice one taste on your tongue, or take a small sip of water" },
];

export function Grounding({ onClose }) {
  const [step, setStep] = useState(0);
  const [checked, setChecked] = useState({});
  const closeRef = useRef(null);
  const current = groundingSteps[step];
  const stepChecks = checked[step] || [];

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const toggleBubble = (idx) => {
    setChecked((prev) => {
      const list = prev[step] || [];
      const next = list.includes(idx) ? list.filter((i) => i !== idx) : [...list, idx];
      return { ...prev, [step]: next };
    });
  };

  return (
    <div className="overlay overlay-sheet" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal sheet grounding-modal" role="dialog" aria-modal="true" aria-labelledby="grounding-title">
        <div className="sheet-grab" aria-hidden="true" />
        <button ref={closeRef} type="button" className="icon-btn modal-close" onClick={onClose} aria-label="Close grounding exercise">
          <Icon name="x" />
        </button>
        <p className="modal-kicker">GROUNDING · {current.sense}</p>
        <div className="grounding-count">{current.count}</div>
        <h2 id="grounding-title" className="grounding-prompt">{current.prompt}</h2>

        <div className="grounding-bubbles" role="group" aria-label={`Tap up to ${current.count} items noticed`}>
          {Array.from({ length: current.count }).map((_, i) => {
            const done = stepChecks.includes(i);
            return (
              <button
                key={i}
                type="button"
                className={`sense-bubble ${done ? "is-checked" : ""}`}
                onClick={() => toggleBubble(i)}
                aria-pressed={done}
                aria-label={`${current.sense} item ${i + 1}`}
              >
                {done ? <Icon name="check" size={16} /> : i + 1}
              </button>
            );
          })}
        </div>

        <div className="grounding-dots" aria-label={`Step ${step + 1} of 5`}>
          {groundingSteps.map((item, index) => (
            <span key={item.count} className={index <= step ? "is-on" : ""} />
          ))}
        </div>

        <div className="modal-foot">
          {step > 0 && (
            <button type="button" className="btn" onClick={() => setStep(step - 1)}>
              Back
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => (step === 4 ? onClose() : setStep(step + 1))}
          >
            {step === 4 ? "Finish" : "Next sense"}
          </button>
        </div>
      </section>
    </div>
  );
}
