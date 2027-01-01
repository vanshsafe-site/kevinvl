import { useState } from "react";
import { RELAX_CATEGORIES, RELAX_MENU } from "../data/exercises.js";
import Icon from "./Icon.jsx";

export default function RelaxLounge({ onOpenExercise, onOpenMixer, soundActive }) {
  const [category, setCategory] = useState("all");

  const featured = RELAX_MENU.find((item) => item.featured);
  const filtered = RELAX_MENU.filter((item) => {
    if (category === "all") return !item.featured;
    return item.category === category;
  });

  const showFeatured = category === "all" || category === featured.category;

  return (
    <section className="relax-page">
      <div className="page-head">
        <p className="eyebrow">Slow menu</p>
        <h1>Take what softens the hour</h1>
        <p className="page-lede">Guided exercises for tense muscles, racing minds, tired eyes, and winding down for sleep.</p>
      </div>

      {/* Sound mixer shortcut banner */}
      <button type="button" className={`sound-banner ${soundActive ? "is-on" : ""}`} onClick={onOpenMixer}>
        <span className="sound-banner-icon">
          {soundActive ? (
            <span className="ambient-bars is-live" aria-hidden="true"><i /><i /><i /><i /></span>
          ) : (
            <Icon name="volume" size={19} />
          )}
        </span>
        <span className="sound-banner-copy">
          <strong>{soundActive ? "Cafe ambience is playing" : "Layer cozy cafe sounds"}</strong>
          <small>Rain, lo-fi chords, fireplace & quiet room</small>
        </span>
        <Icon name="right" size={18} />
      </button>

      {/* Filter pills */}
      <div className="chip-scroll" role="tablist" aria-label="Filter relaxation exercises">
        {RELAX_CATEGORIES.map((c) => (
          <button
            key={c.key}
            type="button"
            role="tab"
            aria-selected={category === c.key}
            className={`mood-chip ${category === c.key ? "is-selected" : ""}`}
            onClick={() => setCategory(c.key)}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Featured JPMR spotlight */}
      {showFeatured && featured && (
        <button
          type="button"
          className="featured-exercise"
          onClick={() => onOpenExercise(featured.id)}
        >
          <div className="featured-badge-row">
            <span className="featured-pill">{featured.badge}</span>
            <span className="featured-time">{featured.duration}</span>
          </div>
          <div className="featured-body">
            <span className="featured-icon">
              <Icon name={featured.icon} size={24} />
            </span>
            <div>
              <h2>{featured.title}</h2>
              <p>{featured.subtitle}</p>
            </div>
          </div>
          <div className="featured-cta">
            <span>Start guided session</span>
            <Icon name="arrow" size={17} />
          </div>
        </button>
      )}

      {/* Exercise menu cards */}
      <div className="relax-grid">
        {filtered
          .filter((item) => !(showFeatured && item.featured))
          .map((item) => (
            <button
              key={item.id}
              type="button"
              className="tool-card"
              onClick={() => onOpenExercise(item.id)}
            >
              <span className="tool-icon">
                <Icon name={item.icon} size={20} />
              </span>
              <span className="tool-copy">
                <span className="tool-title-row">
                  <strong>{item.title}</strong>
                  <span className="tool-time">{item.duration}</span>
                </span>
                <small>{item.subtitle}</small>
              </span>
              <Icon name="right" size={16} />
            </button>
          ))}
      </div>
    </section>
  );
}
