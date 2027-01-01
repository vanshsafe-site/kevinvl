import Icon from "./Icon.jsx";

const TABS = [
  { key: "cafe", label: "Cafe", icon: "coffee" },
  { key: "chat", label: "Chat", icon: "chat" },
  { key: "relax", label: "Relax", icon: "leaf" },
  { key: "journal", label: "Journal", icon: "notebook" },
];

export default function BottomNav({ tab, onChange, hasUnreadReply }) {
  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      {TABS.map((t) => {
        const active = tab === t.key;
        return (
          <button
            key={t.key}
            type="button"
            className={`nav-tab ${active ? "is-active" : ""}`}
            onClick={() => onChange(t.key)}
            aria-current={active ? "page" : undefined}
          >
            <span className="nav-icon-wrap">
              <Icon name={t.icon} size={20} />
              {t.key === "chat" && hasUnreadReply && !active && <span className="nav-dot" aria-hidden="true" />}
            </span>
            <span className="nav-label">{t.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
