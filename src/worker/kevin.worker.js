import {
  env,
  pipeline,
  TextStreamer,
  InterruptableStoppingCriteria,
} from "@huggingface/transformers";

// Always save downloaded model weights in the browser Cache Storage API for fast reloads.
env.useBrowserCache = true;
env.allowLocalModels = false;

let generatorPromise = null;
let activeConfig = null; // { modelId, dtype }
let stopping = null;
let stopRequested = false;
let sawTotalProgress = false;

const post = (msg) => self.postMessage(msg);
const mb = (n) => (n / 1024 / 1024).toFixed(0);

function reportProgress(info) {
  switch (info.status) {
    case "initiate":
      post({ type: "status", text: "Preparing model…" });
      break;
    case "download":
      post({ type: "status", text: "Downloading model to browser cache…" });
      break;
    case "progress_total":
      sawTotalProgress = true;
      post({
        type: "progress",
        progress: info.progress ?? 0,
        detail: info.total ? `${mb(info.loaded)} of ${mb(info.total)} MB` : "Downloading…",
      });
      break;
    case "progress":
      if (!sawTotalProgress) {
        post({
          type: "progress",
          progress: info.progress ?? 0,
          detail: info.file ? `${info.file} — ${Math.round(info.progress ?? 0)}%` : "Downloading…",
        });
      }
      break;
    case "ready":
      post({ type: "status", text: "Starting Kevin…" });
      break;
  }
}

async function disposeCurrent() {
  if (!generatorPromise) return;
  const current = generatorPromise;
  generatorPromise = null;
  try {
    const gen = await current;
    await gen?.dispose?.();
  } catch {
    /* ignore cleanup errors */
  }
}

async function loadCpuModel(modelId, dtype, fallbackDtype) {
  if (generatorPromise && activeConfig?.modelId === modelId && activeConfig?.dtype === dtype) {
    await generatorPromise;
    return activeConfig;
  }

  await disposeCurrent();
  sawTotalProgress = false;

  const tryLoad = async (chosenDtype) => {
    const p = pipeline("text-generation", modelId, {
      device: "wasm",
      dtype: chosenDtype,
      progress_callback: reportProgress,
    });
    generatorPromise = p;
    activeConfig = { modelId, dtype: chosenDtype };
    try {
      await p;
      return activeConfig;
    } catch (err) {
      generatorPromise = null;
      throw err;
    }
  };

  try {
    return await tryLoad(dtype);
  } catch (err) {
    if (fallbackDtype && fallbackDtype !== dtype) {
      return await tryLoad(fallbackDtype);
    }
    throw err;
  }
}

async function generate({ id, system, messages, options }) {
  if (!generatorPromise || !activeConfig) {
    throw new Error("Kevin is still settling in.");
  }

  const generator = await generatorPromise;
  stopping = new InterruptableStoppingCriteria();
  stopRequested = false;

  let full = "";
  let tokenCount = 0;
  let startedAt = 0;

  const streamer = new TextStreamer(generator.tokenizer, {
    skip_prompt: true,
    skip_special_tokens: true,
    callback_function: (text) => {
      if (!startedAt) startedAt = performance.now();
      full += text;
      post({ type: "token", id, text });
    },
    token_callback_function: (tokens) => {
      tokenCount += Array.isArray(tokens) ? tokens.length : 1;
    },
  });

  try {
    await generator([{ role: "system", content: system }, ...messages], {
      max_new_tokens: options?.maxNewTokens ?? 220,
      do_sample: true,
      temperature: options?.temperature ?? 0.7,
      top_p: options?.topP ?? 0.9,
      repetition_penalty: 1.06,
      streamer,
      stopping_criteria: stopping,
    });

    const seconds = startedAt ? (performance.now() - startedAt) / 1000 : 0;
    post({
      type: "done",
      id,
      text: full,
      stopped: stopRequested,
      tps: seconds > 0.3 && tokenCount > 1 ? tokenCount / seconds : null,
    });
  } finally {
    stopping = null;
  }
}

self.onmessage = async ({ data }) => {
  try {
    if (data.type === "load") {
      const cfg = await loadCpuModel(data.modelId, data.dtype, data.fallbackDtype);
      post({ type: "ready", device: "wasm", modelId: cfg.modelId, dtype: cfg.dtype });
    } else if (data.type === "stop") {
      stopRequested = true;
      stopping?.interrupt();
    } else if (data.type === "generate") {
      await generate(data);
    }
  } catch (error) {
    post({
      type: "error",
      id: data?.id ?? null,
      message: error instanceof Error ? error.message : String(error),
    });
  }
};
