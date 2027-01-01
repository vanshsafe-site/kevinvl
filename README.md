# Emotion Estate

Emotion Estate is a cozy cafe emotional-wellbeing web app with Kevin, an **on-device AI companion** powered by `@huggingface/transformers`, plus JPMR progressive muscle relaxation, journaling, grounding, guided breathing, and ambient cafe sounds.

## How Local AI Works

There is **no Gemini API or external LLM backend**. Everything runs directly in your browser inside a Web Worker (`src/worker/kevin.worker.js`):

1. On page load, Emotion Estate quietly loads **`HuggingFaceTB/SmolLM2-135M-Instruct`** on **CPU/WASM** (`q8`, with `q4` fallback; ~140 MB) — no GPU detection delay, so phones, tablets, and computers all work reliably.
2. **Browser caching:** downloaded model files are saved in the browser's Cache Storage (`transformers-cache`) so repeat visits load quickly without re-downloading. Users can inspect cache size or clear cached models anytime in **Settings → Local AI & Model Cache**.

## Privacy & Sync

- **AI inference stays on your device:** prompts and replies are never sent to Google Gemini or any external AI server.
- **Google Sign-In & Supabase sync:** signing in with Google is required to enter the cafe, and saved chats, journal entries, and settings sync to your user-scoped Supabase row (`public.user_data` with strict Row-Level Security).

## Google Sign-In & Supabase Setup

The Supabase backend (`Emotion Estate`, ref `wwyfrspacwcxybzlckml`, region `ap-south-1`) is already created with [`supabase/schema.sql`](./supabase/schema.sql) applied.

1. In **Google Cloud Console → APIs & Services → Credentials**, create an **OAuth 2.0 Client ID** (*Web application*) with authorized redirect URI:
   `https://wwyfrspacwcxybzlckml.supabase.co/auth/v1/callback`
2. In **Supabase Dashboard → Authentication → Providers → Google**, enable Google and paste your Client ID and Client Secret.
3. In **Supabase Dashboard → Authentication → URL Configuration**, set your Site URL (e.g. `https://emotionestate.vercel.app`) and add localhost/preview redirect URLs.
4. Set these environment variables in Vercel (and locally in `.env`):
   - `VITE_SUPABASE_URL=https://wwyfrspacwcxybzlckml.supabase.co`
   - `VITE_SUPABASE_PUBLISHABLE_KEY=<your publishable key from .env.example>` *(legacy `VITE_SUPABASE_ANON_KEY` also works as a fallback)*

## Local Development

```bash
npm install
npm run dev
```

No serverless API is required — `npm run dev` runs the complete app locally.
