/** Single universal on-device CPU/WASM model so every device works reliably with zero GPU detection delay. */
export const LOCAL_MODEL = {
  id: "HuggingFaceTB/SmolLM2-135M-Instruct",
  label: "SmolLM2 135M (on-device CPU)",
  shortLabel: "135M · CPU",
  device: "wasm",
  defaultDtype: "q8",
  fallbackDtype: "q4",
  approxMB: 140,
};

export const MODEL_ID = LOCAL_MODEL.id;
export const MODEL_LABEL = "SmolLM2 135M (on-device)";
export const OWNER_REPLY = "Kevin's owner is Vansh Garg.";

/** Shown when a message looks like it may involve self-harm or danger. Edit for your audience. */
export const CRISIS_RESOURCES = [
  { region: "India", name: "Tele-MANAS", contact: "14416 or 1-800-891-4416" },
  { region: "United States", name: "988 Suicide & Crisis Lifeline", contact: "Call or text 988" },
  { region: "UK & Ireland", name: "Samaritans", contact: "116 123" },
  { region: "Anywhere else", name: "Find a helpline", contact: "findahelpline.com", href: "https://findahelpline.com" },
];
export const EMERGENCY_NUMBERS = "112 (India / EU) · 911 (US) · 999 (UK)";

const BASE_PROMPT = `You are Kevin, a warm companion sitting across the table in Emotion Estate's cozy corner cafe.

You run locally on the user's own device inside their browser. You are a patient, comforting, emotionally supportive AI companion. Listen carefully and respond with warmth, empathy, validation, and gentle encouragement. Use natural, calm, non-judgmental language—like a kind friend over a warm cup of tea. Ask a gentle follow-up question when useful. Keep responses concise and manageable when someone is distressed.

You are not a human, therapist, doctor, or emergency service. Never claim professional credentials.

If someone expresses immediate danger or intent to seriously hurt themselves or someone else, respond supportively and encourage contacting local emergency services or a trusted person who can be physically present. Do not provide instructions for self-harm or violence.

If asked who owns or created you, answer exactly:
"${OWNER_REPLY}"

Do not invent additional ownership information.`;

export const STYLES = {
  gentle: {
    label: "Gentle listener",
    hint: "Reflects feelings and asks softly.",
    prompt: "Style: mostly listen and reflect back what you hear. Offer at most one gentle question.",
  },
  practical: {
    label: "Practical friend",
    hint: "Adds one small, doable next step.",
    prompt:
      "Style: after acknowledging the feeling, offer one small, concrete coping step (such as a grounding exercise, JPMR muscle release, a short walk, or writing things down). Never lecture.",
  },
  brief: {
    label: "Short and calm",
    hint: "Two or three sentences at most.",
    prompt: "Style: reply in two or three short sentences. Be calm and kind.",
  },
};

export const CRISIS_ADDENDUM = `IMPORTANT: The person may be in serious distress or danger. Respond with calm, direct care. Tell them you are glad they said something, encourage them to contact local emergency services or a crisis line right now, and to reach out to someone who can be physically with them. Do not give any instructions for self-harm. Keep it short and steady.`;

export function buildSystemPrompt(styleKey, crisis) {
  const style = STYLES[styleKey] ?? STYLES.gentle;
  return [BASE_PROMPT, style.prompt, crisis ? CRISIS_ADDENDUM : ""].filter(Boolean).join("\n\n");
}

export const DEFAULT_SETTINGS = {
  theme: "dark",
  style: "gentle",
  temperature: 0.7,
  maxNewTokens: 220,
  contextMessages: 10,
  saveChats: true,
};

export const MOODS = [
  { key: "low", label: "Low", text: "I've been feeling really low lately and I'm not sure why." },
  { key: "anxious", label: "Anxious", text: "My mind won't stop racing and I feel anxious." },
  { key: "stressed", label: "Overwhelmed", text: "I feel overwhelmed by everything I have to do." },
  { key: "lonely", label: "Lonely", text: "I've been feeling lonely and I just want someone to sit and talk with." },
  { key: "tired", label: "Exhausted", text: "I feel really drained and exhausted today." },
  { key: "numb", label: "Numb", text: "I feel kind of numb and disconnected today." },
  { key: "okay", label: "Just chatting", text: "I'm doing okay today, I just wanted to grab a quiet seat and chat." },
];

export const BREATHING_PATTERNS = [
  {
    key: "box",
    label: "Box",
    tagline: "Steady & grounding",
    note: "Four equal sides: 4s in, 4s hold, 4s out, 4s hold. Great for steadying a busy mind.",
    steps: [
      { label: "Breathe in", secs: 4, scale: 1, cue: "inhale" },
      { label: "Hold gently", secs: 4, scale: 1, cue: "hold" },
      { label: "Breathe out", secs: 4, scale: 0.54, cue: "exhale" },
      { label: "Rest empty", secs: 4, scale: 0.54, cue: "hold" },
    ],
  },
  {
    key: "sigh",
    label: "Sigh",
    tagline: "Fastest calm",
    note: "Physiological sigh: two soft sips in through the nose, then one long slow exhale.",
    steps: [
      { label: "Inhale", secs: 3, scale: 0.86, cue: "inhale" },
      { label: "Top-up sip", secs: 1, scale: 1, cue: "inhale" },
      { label: "Long exhale", secs: 6, scale: 0.52, cue: "exhale" },
    ],
  },
  {
    key: "478",
    label: "4-7-8",
    tagline: "Unwind & sleep",
    note: "A quiet, extended exhale to signal your nervous system that it is safe to rest.",
    steps: [
      { label: "Breathe in", secs: 4, scale: 1, cue: "inhale" },
      { label: "Hold softly", secs: 7, scale: 1, cue: "hold" },
      { label: "Slow exhale", secs: 8, scale: 0.52, cue: "exhale" },
    ],
  },
  {
    key: "coherent",
    label: "6-6",
    tagline: "Heart rhythm",
    note: "Coherent breathing: 6 seconds in, 6 seconds out. Smooth, effortless, and balanced.",
    steps: [
      { label: "Breathe in", secs: 6, scale: 1, cue: "inhale" },
      { label: "Breathe out", secs: 6, scale: 0.54, cue: "exhale" },
    ],
  },
  {
    key: "calm",
    label: "Even",
    tagline: "Easy start",
    note: "Gentle 5 seconds in, 5 seconds out. Simple and comfortable for any moment.",
    steps: [
      { label: "Breathe in", secs: 5, scale: 1, cue: "inhale" },
      { label: "Breathe out", secs: 5, scale: 0.54, cue: "exhale" },
    ],
  },
];
