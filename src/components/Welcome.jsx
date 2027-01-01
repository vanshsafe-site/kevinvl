import { MOODS } from "../config.js";
import { CAFE_DRINKS } from "../data/exercises.js";
import { greeting } from "../lib/format.js";
import KevinAvatar from "./KevinAvatar.jsx";
import Icon from "./Icon.jsx";
import About from "./About.jsx";
import { PRIVACY_NOTICE } from "../notice.js";

export default function Welcome({ onPickMood, onOpenExercise, onOpenMixer, onGoJournal, onGoRelax, soundActive }) {
  return (
    <section className="cafe-home">
      <h1 className="sr-only">Emotion Estate — Kevin's Cozy Cafe</h1>

      {/* Cozy hero */}
      <div className="cafe-hero">
        <div className="cafe-hero-copy">
          <p className="eyebrow">{greeting()} Welcome in</p>
          <h2>Pull up a warm chair.</h2>
          <p className="cafe-lede">
            No rush, nothing to fix right now. Sit with Kevin, sip something comforting, or unwind with JPMR and quiet sounds.
          </p>
        </div>
        <button
          type="button"
          className="avatar-button"
          onClick={() => onOpenExercise("breathing")}
          aria-label="Open Kevin's breathing exercise"
        >
          <KevinAvatar size={96} breathing />
          <span className="avatar-presence">
            <i /> Kevin's here
          </span>
        </button>
      </div>

      {/* Warm cup order check-in */}
      <div className="section-block">
        <div className="section-row">
          <h3 className="section-heading">Start with a warm cup</h3>
          <span className="section-hint">Opens chat with Kevin</span>
        </div>
        <div className="drink-scroll">
          {CAFE_DRINKS.map((d) => (
            <button
              key={d.key}
              type="button"
              className="drink-card"
              onClick={() => onPickMood(d.prompt)}
            >
              <span className="drink-emoji" aria-hidden="true">{d.emoji}</span>
              <strong>{d.name}</strong>
              <small>{d.mood}</small>
            </button>
          ))}
        </div>
      </div>

      {/* Featured JPMR spotlight */}
      <button
        type="button"
        className="featured-exercise"
        onClick={() => onOpenExercise("jpmr")}
      >
        <div className="featured-badge-row">
          <span className="featured-pill">Deep body unwind</span>
          <span className="featured-time">4–9 min</span>
        </div>
        <div className="featured-body">
          <span className="featured-icon">
            <Icon name="body" size={24} />
          </span>
          <div>
            <h2>JPMR Muscle Relaxation</h2>
            <p>Guided tense & release through your whole body with gentle chimes and a live body map.</p>
          </div>
        </div>
        <div className="featured-cta">
          <span>Begin JPMR</span>
          <Icon name="arrow" size={17} />
        </div>
      </button>

      {/* Mood chips */}
      <div className="section-block">
        <h3 className="section-heading">How are you arriving today?</h3>
        <div className="moods-wrap">
          {MOODS.map((m) => (
            <button
              key={m.key}
              type="button"
              className="mood-chip"
              onClick={() => onPickMood(m.text)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick 2x2 shelf */}
      <div className="section-block">
        <div className="section-row">
          <h3 className="section-heading">Around the cafe</h3>
          <button type="button" className="text-link" onClick={onGoRelax}>
            See all 9 <Icon name="right" size={14} />
          </button>
        </div>
        <div className="quick-grid">
          <button type="button" className="quick-card" onClick={() => onOpenExercise("breathing")}>
            <span className="tool-icon"><Icon name="breath" size={20} /></span>
            <strong>Breathe</strong>
            <small>Box, Sigh & 4-7-8</small>
          </button>
          <button type="button" className="quick-card" onClick={() => onOpenExercise("grounding")}>
            <span className="tool-icon"><Icon name="ground" size={20} /></span>
            <strong>Ground</strong>
            <small>5-4-3-2-1 senses</small>
          </button>
          <button type="button" className="quick-card" onClick={onOpenMixer}>
            <span className="tool-icon"><Icon name="volume" size={20} /></span>
            <strong>{soundActive ? "Sound on" : "Ambience"}</strong>
            <small>Rain, lo-fi & fire</small>
          </button>
          <button type="button" className="quick-card" onClick={onGoJournal}>
            <span className="tool-icon"><Icon name="notebook" size={20} /></span>
            <strong>Journal</strong>
            <small>Private local page</small>
          </button>
        </div>
      </div>

      <p className="privacy-banner" role="note">{PRIVACY_NOTICE}</p>

      <p className="wellness-note">A small pause is progress. Kevin is an AI companion, not a clinician or emergency service.</p>

      <About />
    </section>
  );
}
