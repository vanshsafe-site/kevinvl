import { useState } from "react";
import KevinAvatar from "./KevinAvatar.jsx";
import { signInWithGoogle, supabaseConfigured } from "../lib/supabase.js";

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4A9.6 9.6 0 0 0 2.4 12 9.6 9.6 0 0 0 12 21.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12Z"
      />
      <path
        fill="#34A853"
        d="M3.5 7.3 6.7 9.7A6 6 0 0 1 12 6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4A9.6 9.6 0 0 0 3.5 7.3Z"
      />
      <path
        fill="#FBBC05"
        d="M12 21.6c2.6 0 4.8-.9 6.4-2.4l-3-2.5c-.8.6-1.9 1.1-3.4 1.1a6 6 0 0 1-5.6-4.1l-3.2 2.5A9.6 9.6 0 0 0 12 21.6Z"
      />
      <path
        fill="#4285F4"
        d="M21.2 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.5a4.7 4.7 0 0 1-2.1 3l3 2.5c1.8-1.6 2.8-4.1 2.8-7.8Z"
      />
    </svg>
  );
}

export default function AuthGate() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleGoogle = async () => {
    setBusy(true);
    setError("");
    try {
      await signInWithGoogle();
    } catch (caught) {
      setError(caught?.message || "Could not start Google sign-in. Please try again.");
      setBusy(false);
    }
  };

  return (
    <main className="auth-screen">
      <section className="auth-panel" aria-labelledby="auth-title">
        <KevinAvatar size={92} breathing />
        <p className="auth-kicker">EMOTION ESTATE</p>
        <h1 id="auth-title">Pull up a seat at Kevin's cafe</h1>
        <p className="auth-lede">
          A calm corner to talk with Kevin, unwind with JPMR &amp; gentle breathing, and keep your journal close.
        </p>

        <ul className="feature-list">
          <li>☕ Cozy chat with Kevin</li>
          <li>🧘 JPMR &amp; body scan</li>
          <li>🌬 5 breathing rhythms</li>
          <li>🌧 Cafe sound mixer</li>
        </ul>

        <div className="auth-actions">
          <button
            type="button"
            className="btn btn-google auth-submit"
            onClick={handleGoogle}
            disabled={busy || !supabaseConfigured}
          >
            <GoogleMark />
            <span>{busy ? "Opening Google…" : "Sign in with Google"}</span>
          </button>
        </div>

        {error && <p className="auth-error" role="alert">{error}</p>}

        {!supabaseConfigured && (
          <p className="auth-config-note">
            Sign-in isn't available right now. Please try again shortly.
          </p>
        )}

        <p className="auth-privacy">
          Kevin runs privately on your device using a small language model stored in your browser cache (policy details are inside Settings and FAQ). Saved chats and journal pages sync to your signed-in account.
        </p>
      </section>
    </main>
  );
}
