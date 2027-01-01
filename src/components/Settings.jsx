import { useEffect, useRef, useState } from "react";
import { LOCAL_MODEL, STYLES } from "../config.js";
import Icon from "./Icon.jsx";
import { MODEL_CACHE_NOTICE, PRIVACY_NOTICE } from "../notice.js";

function Toggle({ id, checked, onChange, label, hint }) {
  return (
    <label className="toggle" htmlFor={id}>
      <span className="toggle-text">
        <span>{label}</span>
        {hint && <small>{hint}</small>}
      </span>
      <input id={id} type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="switch" aria-hidden="true" />
    </label>
  );
}

function Range({ id, label, value, min, max, step, onChange, format, hint }) {
  return (
    <div className="field">
      <div className="field-row">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="tnum">
          {format ? format(value) : value}
        </output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      {hint && <small>{hint}</small>}
    </div>
  );
}

export default function Settings({ settings, update, onClose, onDeleteAll, chatCount, user, syncStatus, onSignOut, kevin }) {
  const [confirm, setConfirm] = useState(false);
  const [confirmClearCache, setConfirmClearCache] = useState(false);
  const [cacheClearing, setCacheClearing] = useState(false);
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const cacheMB = kevin?.cacheInfo?.totalMB ?? 0;
  const cacheFiles = kevin?.cacheInfo?.files ?? 0;

  const handleClearCache = async () => {
    if (!kevin?.clearCache) return;
    setCacheClearing(true);
    try {
      await kevin.clearCache();
      setConfirmClearCache(false);
    } finally {
      setCacheClearing(false);
    }
  };

  return (
    <div className="overlay overlay-right" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="settings-title">
        <div className="drawer-head">
          <h2 id="settings-title">Settings</h2>
          <button ref={closeRef} type="button" className="icon-btn" onClick={onClose} aria-label="Close settings">
            <Icon name="x" />
          </button>
        </div>

        <div className="drawer-body">
          <fieldset className="group">
            <legend>Account</legend>
            <div className="account-card">
              <div className="account-mini">
                {user.user_metadata?.avatar_url ? (
                  <img src={user.user_metadata.avatar_url} alt="" className="account-avatar" referrerPolicy="no-referrer" />
                ) : (
                  <span className="account-avatar account-avatar-fallback">
                    {(user.user_metadata?.full_name || user.email || "U")[0].toUpperCase()}
                  </span>
                )}
                <div className="account-meta">
                  <strong className="account-name">{user.user_metadata?.full_name || "Signed in"}</strong>
                  <small className="account-email">{user.email}</small>
                </div>
              </div>
              <div className="account-card-foot">
                <span className={`sync-pill sync-${syncStatus}`}>
                  {syncStatus === "saving" ? "Syncing…" : syncStatus === "error" ? "Sync error" : "Synced"}
                </span>
                <button type="button" className="btn" onClick={onSignOut}>
                  Sign out
                </button>
              </div>
            </div>
          </fieldset>

          <fieldset className="group">
            <legend>Local AI &amp; Model Cache</legend>
            <div className="model-status-card">
              <div className="model-stat-row">
                <span>Engine</span>
                <strong>Universal CPU (WASM)</strong>
              </div>
              <div className="model-stat-row">
                <span>Model</span>
                <strong>{kevin?.modelLabel || LOCAL_MODEL.label}</strong>
              </div>
              {kevin?.tps && (
                <div className="model-stat-row">
                  <span>Speed</span>
                  <strong className="tnum">{kevin.tps.toFixed(1)} tok/s</strong>
                </div>
              )}
              <div className="model-stat-row">
                <span>Browser cache</span>
                <strong className="tnum">
                  {cacheFiles > 0 ? `${cacheMB > 0 ? `${cacheMB} MB · ` : ""}${cacheFiles} files` : "Empty / loading"}
                </strong>
              </div>
            </div>

            <p className="privacy-banner">{MODEL_CACHE_NOTICE}</p>

            {!confirmClearCache ? (
              <button
                type="button"
                className="btn"
                disabled={cacheFiles === 0}
                onClick={() => setConfirmClearCache(true)}
              >
                <Icon name="trash" size={16} /> Clear cached models
              </button>
            ) : (
              <div className="confirm-box">
                <p>Remove downloaded model files from this browser cache? They will re-download on the next page load.</p>
                <div className="row">
                  <button type="button" className="btn btn-danger" disabled={cacheClearing} onClick={handleClearCache}>
                    {cacheClearing ? "Clearing…" : "Clear cache"}
                  </button>
                  <button type="button" className="btn" onClick={() => setConfirmClearCache(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </fieldset>

          <fieldset className="group">
            <legend>Appearance</legend>
            <div className="seg" role="radiogroup" aria-label="Theme">
              {["dark", "light", "system"].map((t) => (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={settings.theme === t}
                  className={`seg-btn ${settings.theme === t ? "is-on" : ""}`}
                  onClick={() => update({ theme: t })}
                >
                  {t[0].toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="group">
            <legend>How Kevin replies</legend>
            {Object.entries(STYLES).map(([key, s]) => (
              <label key={key} className={`radio ${settings.style === key ? "is-on" : ""}`}>
                <input type="radio" name="style" value={key} checked={settings.style === key} onChange={() => update({ style: key })} />
                <span>
                  <b>{s.label}</b>
                  <small>{s.hint}</small>
                </span>
              </label>
            ))}
            <Range
              id="max-tokens"
              label="Max reply length"
              min={80}
              max={384}
              step={20}
              value={settings.maxNewTokens ?? 220}
              onChange={(v) => update({ maxNewTokens: v })}
              format={(v) => `${v} tokens`}
              hint="Shorter replies generate faster on CPU."
            />
            <Range
              id="temp"
              label="Warmth / variety"
              min={0.3}
              max={1.0}
              step={0.05}
              value={settings.temperature ?? 0.7}
              onChange={(v) => update({ temperature: v })}
              format={(v) => Number(v).toFixed(2)}
            />
            <Range
              id="ctx"
              label="Conversation memory"
              min={4}
              max={20}
              step={2}
              value={settings.contextMessages}
              onChange={(v) => update({ contextMessages: v })}
              format={(v) => `Last ${v} messages`}
              hint="Kept locally when generating each reply."
            />
          </fieldset>

          <fieldset className="group">
            <legend>Privacy &amp; Storage</legend>
            <p className="privacy-banner">{PRIVACY_NOTICE}</p>
            <Toggle
              id="save"
              checked={settings.saveChats}
              onChange={(v) => update({ saveChats: v })}
              label="Save conversations in this browser"
              hint="Turning this off erases the local browser copy (cloud sync still follows your signed-in account)."
            />
          </fieldset>

          <fieldset className="group">
            <legend>Your data</legend>
            {!confirm ? (
              <button type="button" className="btn btn-danger" disabled={chatCount === 0} onClick={() => setConfirm(true)}>
                <Icon name="trash" size={16} /> Delete all conversations
              </button>
            ) : (
              <div className="confirm-box">
                <p>Delete all {chatCount} conversation{chatCount === 1 ? "" : "s"}? This can't be undone.</p>
                <div className="row">
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => {
                      onDeleteAll();
                      setConfirm(false);
                    }}
                  >
                    Delete everything
                  </button>
                  <button type="button" className="btn" onClick={() => setConfirm(false)}>
                    Keep them
                  </button>
                </div>
              </div>
            )}
          </fieldset>
        </div>
      </aside>
    </div>
  );
}
