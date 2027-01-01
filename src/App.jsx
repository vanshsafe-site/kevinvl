import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { DEFAULT_SETTINGS, MOODS, OWNER_REPLY, buildSystemPrompt } from "./config.js";
import { chatToMarkdown, downloadText, slug, uid } from "./lib/format.js";
import { detectCrisis, isOwnerQuestion } from "./lib/safety.js";
import { cafeAudio } from "./lib/audio.js";
import { signOutUser, supabase } from "./lib/supabase.js";
import { useChats } from "./hooks/useChats.js";
import { useKevin } from "./hooks/useKevin.js";
import { useLocalStorage } from "./hooks/useLocalStorage.js";
import AuthGate from "./components/AuthGate.jsx";
import BottomNav from "./components/BottomNav.jsx";
import Breathing from "./components/Breathing.jsx";
import Composer from "./components/Composer.jsx";
import { AffirmationsDeck, BodyScan, EyeRest, SleepShuffle, StretchBreak, WorryNapkin } from "./components/Exercises.jsx";
import Icon from "./components/Icon.jsx";
import JPMR from "./components/JPMR.jsx";
import KevinAvatar from "./components/KevinAvatar.jsx";
import Message from "./components/Message.jsx";
import ModelGate from "./components/ModelGate.jsx";
import RelaxLounge from "./components/RelaxLounge.jsx";
import Settings from "./components/Settings.jsx";
import Sidebar from "./components/Sidebar.jsx";
import SoundMixer from "./components/SoundMixer.jsx";
import TopBar from "./components/TopBar.jsx";
import Welcome from "./components/Welcome.jsx";
import { Grounding, JournalView } from "./components/Wellness.jsx";

const DEFAULT_SOUND = { rain: 0, lofi: 0, fire: 0, cafe: 0 };
const JOURNAL_DRAFT_KEY = "kevin-journal-draft";
const JOURNAL_ENTRIES_KEY = "kevin-journal-entries-v1";

function readJournalEntries() {
  try {
    const raw = localStorage.getItem(JOURNAL_ENTRIES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [settings, updateSettings] = useLocalStorage("kevin.settings.v2", DEFAULT_SETTINGS);
  const kevin = useKevin();
  const chats = useChats(settings.saveChats);
  const { active, newChat: chatNew, selectChat: chatSelect, deleteChat: chatDelete, hydrate: hydrateChats } = chats;

  const [tab, setTab] = useState("cafe"); // "cafe" | "chat" | "relax" | "journal"
  const [draft, setDraft] = useState("");
  const [focusSignal, setFocusSignal] = useState(0);
  const [gen, setGen] = useState(null);
  const [hasUnreadReply, setHasUnreadReply] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showMixer, setShowMixer] = useState(false);
  const [activeExercise, setActiveExercise] = useState(null);
  const [soundLevels, setSoundLevels] = useState(DEFAULT_SOUND);

  // Supabase Google Auth & Cloud Sync state
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(!supabase);
  const [syncStatus, setSyncStatus] = useState("idle"); // idle | saving | saved | error
  const [syncVersion, setSyncVersion] = useState(0);
  const [journalTick, setJournalTick] = useState(0);
  const [hydratedUserId, setHydratedUserId] = useState(null);

  const user = session?.user ?? null;
  const soundActive = Object.values(soundLevels).some((v) => v > 0.01);

  useEffect(() => {
    cafeAudio.apply(soundLevels);
  }, [soundLevels]);

  // Listen for Supabase session (including Google OAuth callback redirect).
  useEffect(() => {
    if (!supabase) return;
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session ?? null);
      setAuthReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      if (!nextSession) {
        setHydratedUserId(null);
        setSyncStatus("idle");
      }
      setAuthReady(true);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Hydrate chats, journal, and settings once per signed-in user session.
  useEffect(() => {
    if (!supabase || !user) return;
    if (hydratedUserId === user.id) return;

    let cancelled = false;
    setSyncStatus("saving");

    (async () => {
      try {
        const { data, error } = await supabase
          .from("user_data")
          .select("chats, active_chat_id, journal_draft, journal_entries, settings")
          .eq("user_id", user.id)
          .maybeSingle();

        if (error) throw error;
        if (cancelled) return;

        if (data) {
          const cloudChats = Array.isArray(data.chats) ? data.chats : [];
          if (cloudChats.length > 0) {
            hydrateChats(cloudChats, data.active_chat_id ?? null);
          }
          if (typeof data.journal_draft === "string") {
            localStorage.setItem(JOURNAL_DRAFT_KEY, data.journal_draft);
          }
          if (Array.isArray(data.journal_entries)) {
            localStorage.setItem(JOURNAL_ENTRIES_KEY, JSON.stringify(data.journal_entries));
          }
          if (data.settings && typeof data.settings === "object" && Object.keys(data.settings).length > 0) {
            updateSettings(data.settings);
          }
          setSyncVersion((v) => v + 1);
        }
        setHydratedUserId(user.id);
        setSyncStatus("saved");
      } catch {
        if (!cancelled) {
          setHydratedUserId(user.id);
          setSyncStatus("error");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, hydratedUserId, hydrateChats, updateSettings]);

  // Debounced auto-sync to Supabase whenever chats, journal, or settings change.
  useEffect(() => {
    if (!supabase || !user || hydratedUserId !== user.id) return;

    const timer = window.setTimeout(async () => {
      setSyncStatus("saving");
      try {
        const { error } = await supabase.from("user_data").upsert(
          {
            user_id: user.id,
            chats: chats.chats,
            active_chat_id: active?.id ?? null,
            journal_draft: localStorage.getItem(JOURNAL_DRAFT_KEY) || "",
            journal_entries: readJournalEntries(),
            settings,
          },
          { onConflict: "user_id" }
        );
        if (error) throw error;
        setSyncStatus("saved");
      } catch {
        setSyncStatus("error");
      }
    }, 900);

    return () => window.clearTimeout(timer);
  }, [user, hydratedUserId, chats.chats, active?.id, settings, journalTick]);

  const handleJournalChange = useCallback(() => {
    setJournalTick((t) => t + 1);
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      await signOutUser();
    } finally {
      setSession(null);
      setShowSettings(false);
      setSidebarOpen(false);
    }
  }, []);

  const ready = kevin.phase === "ready";
  const messages = active?.messages ?? [];
  const isEmpty = messages.length === 0;

  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const t = settings.theme === "system" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : settings.theme;
      root.setAttribute("data-theme", t);
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "light" ? "#f6f1e8" : "#161210");
    };
    apply();
    if (settings.theme !== "system") return;
    const mq = matchMedia("(prefers-color-scheme: light)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [settings.theme]);

  const scroller = useRef(null);
  const stick = useRef(true);
  const [showJump, setShowJump] = useState(false);
  const last = messages[messages.length - 1];

  const scrollDown = useCallback((smooth = false) => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  }, []);

  useLayoutEffect(() => {
    if (tab !== "chat") {
      scroller.current?.scrollTo({ top: 0 });
      setShowJump(false);
      return;
    }
    if (isEmpty) scroller.current?.scrollTo({ top: 0 });
    else if (stick.current) scrollDown();
  }, [tab, last?.content, messages.length, isEmpty, scrollDown]);

  useLayoutEffect(() => {
    if (tab !== "chat") return;
    stick.current = true;
    if (isEmpty) scroller.current?.scrollTo({ top: 0 });
    else scrollDown();
    setShowJump(false);
  }, [active?.id, tab, isEmpty, scrollDown]);

  const onScroll = () => {
    if (tab !== "chat") return;
    const el = scroller.current;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 90;
    stick.current = near;
    setShowJump(!near && !isEmpty);
  };

  const run = useCallback(
    (chatId, botId, history, crisis) => {
      const context = history
        .filter((m) => m.content.trim())
        .slice(-settings.contextMessages)
        .map(({ role, content }) => ({ role, content }));
      while (context.length && context[0].role !== "user") context.shift();

      setGen({ chatId, botId });
      kevin.generate(
        {
          system: buildSystemPrompt(settings.style, crisis),
          messages: context,
          options: {
            temperature: settings.temperature ?? 0.7,
            maxNewTokens: settings.maxNewTokens ?? 220,
          },
        },
        {
          onToken: (t) => chats.patchMessage(chatId, botId, (m) => ({ content: m.content + t })),
          onDone: (d) => {
            const text = (d.text || "").trim();
            if (!text && d.stopped) {
              chats.dropMessage(chatId, botId);
            } else {
              chats.patchMessage(chatId, botId, {
                streaming: false,
                stopped: d.stopped,
                content: text || "I didn't manage to find the words that time. Could you try sending that again?",
              });
              setHasUnreadReply(true);
            }
            setGen(null);
          },
          onError: (message) => {
            chats.patchMessage(chatId, botId, (m) => ({ streaming: false, error: message || "Unknown error", content: m.content }));
            setGen(null);
          },
        }
      );
    },
    [kevin, chats, settings.contextMessages, settings.style, settings.temperature, settings.maxNewTokens]
  );

  const send = useCallback(
    (raw) => {
      const text = raw.trim();
      if (!text || gen || !ready) return;

      const chatId = chats.ensureChat();
      const now = Date.now();
      const crisis = detectCrisis(text);
      const userMsg = { id: uid(), role: "user", content: text, ts: now, ...(crisis && { crisis: true }) };
      setDraft("");
      setTab("chat");
      setHasUnreadReply(false);
      stick.current = true;

      if (isOwnerQuestion(text)) {
        chats.addMessages(chatId, [userMsg, { id: uid(), role: "assistant", content: OWNER_REPLY, ts: now, owner: true }]);
        return;
      }

      const bot = { id: uid(), role: "assistant", content: "", ts: now, streaming: true, ...(crisis && { crisis: true }) };
      const history = [...(active?.messages ?? []), userMsg];
      chats.addMessages(chatId, [userMsg, bot]);
      const recentCrisis = history.slice(-6).some((m) => m.role === "user" && m.crisis);
      run(chatId, bot.id, history, recentCrisis);
    },
    [gen, ready, chats, active, run]
  );

  const regenerate = useCallback(() => {
    if (!active || gen || !ready) return;
    const lastMsg = active.messages[active.messages.length - 1];
    if (lastMsg?.role !== "assistant" || lastMsg.owner) return;
    const history = active.messages.slice(0, -1);
    if (!history.some((m) => m.role === "user")) return;

    chats.dropMessage(active.id, lastMsg.id);
    const bot = { id: uid(), role: "assistant", content: "", ts: Date.now(), streaming: true, ...(lastMsg.crisis && { crisis: true }) };
    chats.addMessages(active.id, [bot]);
    stick.current = true;
    run(active.id, bot.id, history, history.slice(-6).some((m) => m.role === "user" && m.crisis));
  }, [active, gen, ready, chats, run]);

  const switchTab = useCallback((nextTab) => {
    setTab(nextTab);
    if (nextTab === "chat") setHasUnreadReply(false);
  }, []);

  const openChatWithPrompt = useCallback((text) => {
    setDraft(text);
    setTab("chat");
    setHasUnreadReply(false);
    setFocusSignal((n) => n + 1);
  }, []);

  const newChat = useCallback(() => {
    chatNew();
    setDraft("");
    setTab("chat");
    setHasUnreadReply(false);
    setSidebarOpen(false);
    setFocusSignal((n) => n + 1);
  }, [chatNew]);

  const selectChat = useCallback(
    (id) => {
      chatSelect(id);
      setTab("chat");
      setHasUnreadReply(false);
      setSidebarOpen(false);
    },
    [chatSelect]
  );

  const stopGeneration = kevin.stop;
  const deleteChat = useCallback(
    (id) => {
      if (gen?.chatId === id) stopGeneration();
      chatDelete(id);
    },
    [gen, stopGeneration, chatDelete]
  );

  const exportChat = () => {
    if (active) downloadText(`kevin-${slug(active.title)}.md`, chatToMarkdown(active));
  };

  const closeExercise = useCallback(() => setActiveExercise(null), []);
  const closeSettings = useCallback(() => setShowSettings(false), []);
  const closeMixer = useCallback(() => setShowMixer(false), []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);
  const openSidebar = useCallback(() => setSidebarOpen(true), []);

  const lastIsBot = last?.role === "assistant" && !last.owner && !gen;

  const topTitle =
    tab === "cafe"
      ? "Kevin's Cafe"
      : tab === "relax"
      ? "Relax & JPMR"
      : tab === "journal"
      ? "Notebook"
      : isEmpty
      ? "Table for two"
      : active.title;

  if (!authReady) return null;

  if (!session) {
    return <AuthGate />;
  }

  return (
    <div className="app">
      <Sidebar
        chats={chats.chats}
        activeId={active?.id}
        open={sidebarOpen}
        tab={tab}
        user={user}
        syncStatus={syncStatus}
        onTab={switchTab}
        onNew={newChat}
        onSelect={selectChat}
        onDelete={deleteChat}
        onSignOut={handleSignOut}
        onClose={closeSidebar}
      />

      <div className="stage">
        <TopBar
          title={topTitle}
          kevin={kevin}
          showExport={tab === "chat" && !isEmpty}
          soundActive={soundActive}
          onMenu={openSidebar}
          onMixer={() => setShowMixer(true)}
          onExport={exportChat}
          onSettings={() => setShowSettings(true)}
        />

        <main className={`scroll ${tab === "chat" ? "scroll-chat" : ""}`} ref={scroller} onScroll={onScroll}>
          <div className="column">
            {tab === "cafe" && (
              <Welcome
                onPickMood={openChatWithPrompt}
                onOpenExercise={setActiveExercise}
                onOpenMixer={() => setShowMixer(true)}
                onGoJournal={() => switchTab("journal")}
                onGoRelax={() => switchTab("relax")}
                soundActive={soundActive}
              />
            )}

            {tab === "relax" && (
              <RelaxLounge
                onOpenExercise={setActiveExercise}
                onOpenMixer={() => setShowMixer(true)}
                soundActive={soundActive}
              />
            )}

            {tab === "journal" && (
              <JournalView
                syncVersion={syncVersion}
                onJournalChange={handleJournalChange}
              />
            )}

            {tab === "chat" && (
              isEmpty ? (
                <section className="chat-empty">
                  <KevinAvatar size={76} breathing />
                  <h2>Sit comfortably — what's on your mind?</h2>
                  <p>Kevin is right here to listen softly, at your own pace.</p>
                  {!ready && <ModelGate kevin={kevin} />}
                  <div className="moods-wrap chat-starters">
                    {MOODS.slice(0, 5).map((m) => (
                      <button
                        key={m.key}
                        type="button"
                        className="mood-chip"
                        onClick={() => openChatWithPrompt(m.text)}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </section>
              ) : (
                <div className="thread" role="log" aria-live="polite" aria-label="Conversation">
                  {messages.map((m, i) => (
                    <Message
                      key={m.id}
                      message={m}
                      canRegenerate={lastIsBot && i === messages.length - 1}
                      onRegenerate={i === messages.length - 1 ? regenerate : undefined}
                    />
                  ))}
                </div>
              )
            )}
          </div>
        </main>

        {tab === "chat" && showJump && (
          <button type="button" className="jump" onClick={() => scrollDown(true)} aria-label="Jump to latest message">
            <Icon name="down" size={16} />
          </button>
        )}

        {tab === "chat" && (
          <div className="dock">
            <div className="column">
              {!isEmpty && !ready && <ModelGate kevin={kevin} compact />}
              <Composer
                value={draft}
                onChange={setDraft}
                onSend={send}
                onStop={stopGeneration}
                ready={ready}
                generating={!!gen}
                focusSignal={focusSignal}
              />
              <p className="dock-note">
                Private on your device · Kevin is an AI companion, not a therapist.
              </p>
            </div>
          </div>
        )}

        <BottomNav tab={tab} onChange={switchTab} hasUnreadReply={hasUnreadReply} />
      </div>

      {showSettings && (
        <Settings
          settings={settings}
          update={updateSettings}
          onClose={closeSettings}
          onDeleteAll={chats.clearAll}
          chatCount={chats.chats.length}
          user={user}
          syncStatus={syncStatus}
          onSignOut={handleSignOut}
          kevin={kevin}
        />
      )}
      {showMixer && (
        <SoundMixer
          levels={soundLevels}
          onChange={setSoundLevels}
          onClose={closeMixer}
        />
      )}
      {activeExercise === "jpmr" && (
        <JPMR onClose={closeExercise} onTalkToKevin={openChatWithPrompt} />
      )}
      {activeExercise === "breathing" && <Breathing onClose={closeExercise} />}
      {activeExercise === "grounding" && <Grounding onClose={closeExercise} />}
      {activeExercise === "bodyscan" && <BodyScan onClose={closeExercise} />}
      {activeExercise === "stretch" && <StretchBreak onClose={closeExercise} />}
      {activeExercise === "eyerest" && <EyeRest onClose={closeExercise} />}
      {activeExercise === "worry" && <WorryNapkin onClose={closeExercise} />}
      {activeExercise === "affirmations" && <AffirmationsDeck onClose={closeExercise} />}
      {activeExercise === "sleep" && <SleepShuffle onClose={closeExercise} />}
    </div>
  );
}
