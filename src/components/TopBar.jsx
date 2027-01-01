import Icon from "./Icon.jsx";
import KevinAvatar from "./KevinAvatar.jsx";

export default function TopBar({ title, kevin, showExport, soundActive, onMenu, onMixer, onExport, onSettings }) {
  const { phase } = kevin;
  const label =
    phase === "ready"
      ? "Here with you"
      : phase === "error"
      ? "Resting"
      : "Getting cozy…";

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button type="button" className="icon-btn menu-btn" onClick={onMenu} aria-label="Open conversations">
          <Icon name="menu" />
        </button>
        <KevinAvatar size={30} alive={phase === "loading" || phase === "checking"} />
        <div className="topbar-meta">
          <div className="topbar-title">{title}</div>
          <span className={`topbar-status status-${phase}`} aria-live="polite">
            <span className="status-dot" />
            {label}
          </span>
        </div>
      </div>

      <div className="topbar-actions">
        <button
          type="button"
          className={`icon-btn sound-top-btn ${soundActive ? "is-playing" : ""}`}
          onClick={onMixer}
          aria-label="Cafe sound mixer"
          title="Cafe sound mixer"
        >
          {soundActive ? (
            <span className="ambient-bars is-live" aria-hidden="true"><i /><i /><i /></span>
          ) : (
            <Icon name="volume" size={19} />
          )}
        </button>
        {showExport && (
          <button type="button" className="icon-btn" onClick={onExport} aria-label="Export conversation" title="Export conversation">
            <Icon name="download" size={19} />
          </button>
        )}
        <button type="button" className="icon-btn" onClick={onSettings} aria-label="Settings" title="Settings">
          <Icon name="sliders" size={19} />
        </button>
      </div>
    </header>
  );
}
