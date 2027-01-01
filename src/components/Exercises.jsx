import { useEffect, useMemo, useRef, useState } from "react";
import { AFFIRMATIONS, BODY_SCAN_ZONES, SLEEP_SHUFFLE_WORDS, STRETCHES } from "../data/exercises.js";
import { playChime } from "../lib/audio.js";
import Icon from "./Icon.jsx";

function SheetShell({ kicker, title, onClose, children, extraClass = "" }) {
  const closeRef = useRef(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="overlay overlay-sheet" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className={`modal sheet ${extraClass}`} role="dialog" aria-modal="true" aria-labelledby="sheet-title">
        <div className="sheet-grab" aria-hidden="true" />
        <button ref={closeRef} type="button" className="icon-btn modal-close" onClick={onClose} aria-label="Close">
          <Icon name="x" />
        </button>
        {kicker && <p className="modal-kicker">{kicker}</p>}
        <h2 id="sheet-title" className="modal-title">{title}</h2>
        {children}
      </section>
    </div>
  );
}

/* ---------- 1. Body Scan Meditation ---------- */
export function BodyScan({ onClose }) {
  const [pace, setPace] = useState(30);
  const [running, setRunning] = useState(false);
  const [idx, setIdx] = useState(0);
  const [secsLeft, setSecsLeft] = useState(30);
  const [done, setDone] = useState(false);
  const [chimeOn, setChimeOn] = useState(true);

  const zone = BODY_SCAN_ZONES[idx];

  useEffect(() => {
    if (!running || done) return;
    if (secsLeft <= 0) {
      if (idx < BODY_SCAN_ZONES.length - 1) {
        setIdx((i) => i + 1);
        setSecsLeft(pace);
        if (chimeOn) playChime("release");
      } else {
        setRunning(false);
        setDone(true);
        if (chimeOn) playChime("done");
      }
      return;
    }
    const t = window.setTimeout(() => setSecsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [running, done, secsLeft, idx, pace, chimeOn]);

  const restart = (newPace = pace) => {
    setPace(newPace);
    setIdx(0);
    setSecsLeft(newPace);
    setDone(false);
    setRunning(false);
  };

  const progress = ((idx + (1 - secsLeft / pace)) / BODY_SCAN_ZONES.length) * 100;

  return (
    <SheetShell kicker="BODY SCAN MEDITATION" title={done ? "Quietly arrived" : zone.name} onClose={onClose} extraClass="scan-modal">
      <div className="jpmr-progress-track" style={{ marginTop: 14 }}>
        <div className="jpmr-progress-fill" style={{ width: `${done ? 100 : progress}%` }} />
      </div>

      {done ? (
        <div className="exercise-done-inline">
          <p className="modal-note">You gently checked in with your whole body from crown to toes. Carry this softness with you.</p>
          <div className="modal-foot">
            <button type="button" className="btn" onClick={() => restart()}>Repeat scan</button>
            <button type="button" className="btn btn-primary" onClick={onClose}>Done</button>
          </div>
        </div>
      ) : (
        <>
          <div className="scan-orb">
            <span className="tnum">{secsLeft}</span>
            <small>Zone {idx + 1} / {BODY_SCAN_ZONES.length}</small>
          </div>
          <p className="exercise-prompt">{zone.prompt}</p>

          <div className="seg" role="radiogroup" aria-label="Seconds per zone">
            {[20, 30, 45].map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={pace === s}
                className={`seg-btn ${pace === s ? "is-on" : ""}`}
                onClick={() => restart(s)}
              >
                {s}s / zone
              </button>
            ))}
          </div>

          <div className="jpmr-controls">
            <button
              type="button"
              className="btn btn-icon-round"
              disabled={idx === 0}
              onClick={() => { setIdx((i) => Math.max(0, i - 1)); setSecsLeft(pace); }}
              aria-label="Previous zone"
            >
              <Icon name="left" size={18} />
            </button>
            <button
              type="button"
              className="btn btn-primary jpmr-play-btn"
              onClick={() => {
                if (!running && chimeOn) playChime("inhale");
                setRunning((r) => !r);
              }}
            >
              <Icon name={running ? "pause" : "play"} size={17} />
              {running ? "Pause" : "Begin scan"}
            </button>
            <button
              type="button"
              className="btn btn-icon-round"
              disabled={idx >= BODY_SCAN_ZONES.length - 1}
              onClick={() => { setIdx((i) => Math.min(BODY_SCAN_ZONES.length - 1, i + 1)); setSecsLeft(pace); }}
              aria-label="Next zone"
            >
              <Icon name="right" size={18} />
            </button>
          </div>

          <button type="button" className={`pill-toggle ${chimeOn ? "is-on" : ""}`} onClick={() => setChimeOn((v) => !v)}>
            <Icon name="bell" size={14} /> Soft zone chime
          </button>
        </>
      )}
    </SheetShell>
  );
}

/* ---------- 2. Gentle Stretch Break ---------- */
export function StretchBreak({ onClose }) {
  const [idx, setIdx] = useState(0);
  const [running, setRunning] = useState(false);
  const [secsLeft, setSecsLeft] = useState(STRETCHES[0].secs);
  const [done, setDone] = useState(false);

  const item = STRETCHES[idx];

  useEffect(() => {
    if (!running || done) return;
    if (secsLeft <= 0) {
      if (idx < STRETCHES.length - 1) {
        const next = idx + 1;
        setIdx(next);
        setSecsLeft(STRETCHES[next].secs);
        playChime("release");
      } else {
        setRunning(false);
        setDone(true);
        playChime("done");
      }
      return;
    }
    const t = window.setTimeout(() => setSecsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [running, done, secsLeft, idx]);

  const go = (next) => {
    const clamped = Math.max(0, Math.min(STRETCHES.length - 1, next));
    setIdx(clamped);
    setSecsLeft(STRETCHES[clamped].secs);
    setDone(false);
  };

  return (
    <SheetShell kicker="GENTLE DESK & SOFA STRETCHES" title={done ? "All loosened up" : item.name} onClose={onClose}>
      {done ? (
        <div className="exercise-done-inline">
          <div className="done-glow"><Icon name="stretch" size={28} /></div>
          <p className="modal-note">Nice work moving gently. Take a sip of water if you have some nearby.</p>
          <div className="modal-foot">
            <button type="button" className="btn" onClick={() => { go(0); setRunning(false); }}>Again</button>
            <button type="button" className="btn btn-primary" onClick={onClose}>Done</button>
          </div>
        </div>
      ) : (
        <>
          <p className="stretch-side">{item.side}</p>
          <div className="scan-orb stretch-orb">
            <span className="tnum">{secsLeft}s</span>
            <small>{idx + 1} of {STRETCHES.length}</small>
          </div>
          <p className="exercise-prompt">{item.cue}</p>
          <div className="grounding-dots">
            {STRETCHES.map((_, i) => (
              <span key={i} className={i <= idx ? "is-on" : ""} />
            ))}
          </div>
          <div className="jpmr-controls">
            <button type="button" className="btn btn-icon-round" disabled={idx === 0} onClick={() => go(idx - 1)} aria-label="Previous stretch">
              <Icon name="left" size={18} />
            </button>
            <button type="button" className="btn btn-primary jpmr-play-btn" onClick={() => setRunning((r) => !r)}>
              <Icon name={running ? "pause" : "play"} size={17} />
              {running ? "Pause" : "Start timer"}
            </button>
            <button type="button" className="btn btn-icon-round" disabled={idx >= STRETCHES.length - 1} onClick={() => go(idx + 1)} aria-label="Next stretch">
              <Icon name="right" size={18} />
            </button>
          </div>
        </>
      )}
    </SheetShell>
  );
}

/* ---------- 3. 20-20-20 Eye Rest ---------- */
export function EyeRest({ onClose }) {
  const [phase, setPhase] = useState("ready"); // "ready" | "gaze" | "palm" | "done"
  const [secs, setSecs] = useState(20);

  useEffect(() => {
    if (phase !== "gaze" && phase !== "palm") return;
    if (secs <= 0) {
      if (phase === "gaze") {
        playChime("release");
        setPhase("palm");
        setSecs(15);
      } else {
        playChime("done");
        setPhase("done");
      }
      return;
    }
    const t = window.setTimeout(() => setSecs((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [phase, secs]);

  return (
    <SheetShell
      kicker="20-20-20 SCREEN BREAK"
      title={phase === "done" ? "Eyes refreshed" : phase === "palm" ? "Warm eye palming" : "Look away into the distance"}
      onClose={onClose}
    >
      <div className={`eye-orb ${phase === "palm" ? "is-dim" : ""}`}>
        <span className="tnum">{phase === "done" ? "✓" : phase === "ready" ? "20s" : `${secs}s`}</span>
      </div>
      <p className="exercise-prompt">
        {phase === "ready" && "Step 1: Look softly at something ~20 feet away for 20 seconds. Step 2: Cup warm palms gently over closed eyes for 15 seconds."}
        {phase === "gaze" && "Relax your focus on the farthest window, tree, or wall you can see. Let yourself blink slowly and naturally."}
        {phase === "palm" && "Rub your palms together until warm, then cup them lightly over closed eyes — no pressure on the eyeballs. Breathe easy."}
        {phase === "done" && "Slowly lower your hands and let your eyes adjust before returning to the screen."}
      </p>
      <div className="modal-foot">
        {phase === "ready" && (
          <button type="button" className="btn btn-primary btn-wide" onClick={() => { playChime("inhale"); setPhase("gaze"); setSecs(20); }}>
            Start eye rest
          </button>
        )}
        {(phase === "gaze" || phase === "palm") && (
          <button type="button" className="btn" onClick={() => { setPhase("ready"); setSecs(20); }}>Reset</button>
        )}
        {phase === "done" && (
          <button type="button" className="btn btn-primary btn-wide" onClick={onClose}>Back to cafe</button>
        )}
      </div>
    </SheetShell>
  );
}

/* ---------- 4. Worry Napkin (Write & Let Go) ---------- */
export function WorryNapkin({ onClose }) {
  const [text, setText] = useState("");
  const [releasing, setReleasing] = useState(false);
  const [released, setReleased] = useState(false);

  const release = () => {
    if (!text.trim()) return;
    setReleasing(true);
    playChime("release");
    window.setTimeout(() => {
      setText("");
      setReleasing(false);
      setReleased(true);
    }, 950);
  };

  return (
    <SheetShell kicker="CAFE NAPKIN · NEVER SAVED OR SENT" title={released ? "Set down on the table" : "Write a worry & let it go"} onClose={onClose}>
      {released ? (
        <div className="exercise-done-inline">
          <div className="done-glow"><Icon name="feather" size={28} /></div>
          <p className="modal-note">
            That note has faded away. You didn't save it or send it anywhere — you just gave yourself a little breathing room from carrying it alone.
          </p>
          <div className="modal-foot">
            <button type="button" className="btn" onClick={() => setReleased(false)}>Write another</button>
            <button type="button" className="btn btn-primary" onClick={onClose}>Done</button>
          </div>
        </div>
      ) : (
        <>
          <p className="modal-note">Scribble out a noisy thought or fear. When you tap "Set it down," it gently dissolves away.</p>
          <div className={`napkin-wrap ${releasing ? "is-dissolving" : ""}`}>
            <textarea
              className="napkin-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What's weighing on you right now?"
              aria-label="Temporary worry note"
            />
          </div>
          <div className="modal-foot">
            <button type="button" className="btn btn-primary btn-wide" disabled={!text.trim() || releasing} onClick={release}>
              <Icon name="feather" size={16} />
              {releasing ? "Letting it dissolve…" : "Set it down & clear"}
            </button>
          </div>
        </>
      )}
    </SheetShell>
  );
}

/* ---------- 5. Comfort Coasters (Affirmations Deck) ---------- */
export function AffirmationsDeck({ onClose }) {
  const categories = Object.keys(AFFIRMATIONS);
  const [cat, setCat] = useState(categories[0]);
  const [index, setIndex] = useState(0);
  const cards = AFFIRMATIONS[cat];

  const pickCat = (c) => {
    setCat(c);
    setIndex(0);
  };

  return (
    <SheetShell kicker="COMFORT COASTERS" title="Gentle reminders" onClose={onClose}>
      <div className="seg seg-scroll" role="tablist" aria-label="Mood category">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={cat === c}
            className={`seg-btn ${cat === c ? "is-on" : ""}`}
            onClick={() => pickCat(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="coaster-card"
        onClick={() => setIndex((i) => (i + 1) % cards.length)}
        aria-label="Tap for next gentle reminder"
      >
        <span className="coaster-mark" aria-hidden="true">☕</span>
        <p key={`${cat}-${index}`} className="coaster-quote">{cards[index]}</p>
        <small className="coaster-hint">Tap coaster for another ({index + 1}/{cards.length})</small>
      </button>

      <div className="modal-foot">
        <button type="button" className="btn" onClick={() => setIndex((i) => (i - 1 + cards.length) % cards.length)}>
          Previous
        </button>
        <button type="button" className="btn btn-primary" onClick={() => setIndex((i) => (i + 1) % cards.length)}>
          Next card
        </button>
      </div>
    </SheetShell>
  );
}

/* ---------- 6. Sleep Cognitive Shuffle ---------- */
export function SleepShuffle({ onClose }) {
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(5); // seconds per cozy word
  const [idx, setIdx] = useState(0);

  const deck = useMemo(() => {
    const arr = [...SLEEP_SHUFFLE_WORDS];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, []);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setIdx((i) => (i + 1) % deck.length), speed * 1000);
    return () => window.clearInterval(t);
  }, [running, speed, deck.length]);

  return (
    <SheetShell kicker="SLEEP WIND-DOWN" title="Cognitive Shuffle" onClose={onClose} extraClass="sleep-modal">
      <p className="modal-note">
        Picture each gentle, ordinary object softly in your mind for a few seconds. Random neutral imagery gently tells racing thoughts it's time to sleep.
      </p>

      <div className="sleep-word-stage" aria-live="polite">
        <span key={idx} className={`sleep-word ${running ? "is-drifting" : ""}`}>
          {deck[idx]}
        </span>
      </div>

      <div className="seg" role="radiogroup" aria-label="Word pace">
        {[4, 6, 9].map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={speed === s}
            className={`seg-btn ${speed === s ? "is-on" : ""}`}
            onClick={() => setSpeed(s)}
          >
            Every {s}s
          </button>
        ))}
      </div>

      <div className="modal-foot">
        <button type="button" className="btn" onClick={() => setIdx((i) => (i + 1) % deck.length)}>
          Next image
        </button>
        <button type="button" className="btn btn-primary" onClick={() => setRunning((r) => !r)}>
          <Icon name={running ? "pause" : "play"} size={16} />
          {running ? "Pause" : "Drift gently"}
        </button>
      </div>
    </SheetShell>
  );
}
