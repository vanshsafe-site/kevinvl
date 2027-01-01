import { memo, useEffect, useState } from "react";
import { relativeDay } from "../lib/format.js";
import Icon from "./Icon.jsx";
import KevinAvatar from "./KevinAvatar.jsx";

function ChatItem({ chat, active, onSelect, onDelete }) {
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!confirming) return;
    const t = setTimeout(() => setConfirming(false), 3000);
    return () => clearTimeout(t);
  }, [confirming]);

  return (
    <li className={`chat-item ${active ? "is-active" : ""}`}>
      <button type="button" className="chat-open" onClick={() => onSelect(chat.id)} aria-current={active ? "true" : undefined}>
        <span className="chat-title">{chat.title}</span>
      </button>
      <button
        type="button"
        className={`icon-btn sm chat-del ${confirming ? "is-confirm" : ""}`}
        onClick={() => (confirming ? onDelete(chat.id) : setConfirming(true))}
        aria-label={confirming ? `Confirm delete ${chat.title}` : `Delete ${chat.title}`}
        title={confirming ? "Tap again to delete" : "Delete"}
      >
        {confirming ? <span className="confirm-text">Delete?</span> : <Icon name="trash" size={15} />}
      </button>
    </li>
  );
}

function Sidebar({ chats, activeId, open, tab, user, syncStatus, onTab, onNew, onSelect, onDelete, onSignOut, onClose }) {
  const groups = [];
  for (const chat of [...chats].sort((a, b) => b.updatedAt - a.updatedAt)) {
    const label = relativeDay(chat.updatedAt);
    const g = groups.find((x) => x.label === label);
    g ? g.items.push(chat) : groups.push({ label, items: [chat] });
  }

  return (
    <>
      <div className={`scrim ${open ? "is-open" : ""}`} onClick={onClose} aria-hidden="true" />
      <aside className={`sidebar ${open ? "is-open" : ""}`} aria-label="Cafe navigation and conversations">
        <div className="side-head">
          <div className="brand">
            <KevinAvatar size={34} />
            <div>
              <div className="brand-name">Emotion Estate</div>
              <div className="brand-tag">Kevin's cozy cafe</div>
            </div>
          </div>
          <button type="button" className="icon-btn side-close" onClick={onClose} aria-label="Close menu">
            <Icon name="x" />
          </button>
        </div>

        {/* Desktop quick links */}
        <div className="side-nav">
          {[
            { key: "cafe", label: "Cafe lounge", icon: "coffee" },
            { key: "chat", label: "Talk to Kevin", icon: "chat" },
            { key: "relax", label: "Relax & JPMR", icon: "leaf" },
            { key: "journal", label: "Notebook", icon: "notebook" },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              className={`side-nav-btn ${tab === item.key ? "is-active" : ""}`}
              onClick={() => { onTab(item.key); onClose(); }}
            >
              <Icon name={item.icon} size={17} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <button type="button" className="btn btn-new" onClick={onNew}>
          <Icon name="plus" size={16} /> New conversation
        </button>

        <nav className="side-list">
          {groups.length === 0 && <p className="side-empty">Your chats with Kevin will sit right here.</p>}
          {groups.map((g) => (
            <section key={g.label}>
              <h2 className="side-group">{g.label}</h2>
              <ul>
                {g.items.map((c) => (
                  <ChatItem key={c.id} chat={c} active={c.id === activeId} onSelect={onSelect} onDelete={onDelete} />
                ))}
              </ul>
            </section>
          ))}
        </nav>

        <div className="side-account">
          <div className="account-mini">
            {user.user_metadata?.avatar_url ? (
              <img src={user.user_metadata.avatar_url} alt="" className="account-avatar" referrerPolicy="no-referrer" />
            ) : (
              <span className="account-avatar account-avatar-fallback">
                {(user.user_metadata?.full_name || user.email || "U")[0].toUpperCase()}
              </span>
            )}
            <div className="account-meta">
              <strong className="account-name">{user.user_metadata?.full_name || user.email}</strong>
              <small className="account-sync">
                {syncStatus === "saving" ? "Syncing…" : syncStatus === "error" ? "Sync paused" : "Synced with Google"}
              </small>
            </div>
          </div>
          <button type="button" className="icon-btn sm" onClick={onSignOut} aria-label="Sign out" title="Sign out">
            <Icon name="x" size={16} />
          </button>
        </div>

        <p className="side-foot">
          Replies stay private on your device. Saved chats, journal &amp; settings sync to your signed-in account. Policy details live in Settings &amp; FAQ.
        </p>
      </aside>
    </>
  );
}

export default memo(Sidebar);
