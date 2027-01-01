import { useCallback, useEffect, useRef, useState } from "react";
import { LOCAL_MODEL } from "../config.js";
import { clearModelCache, inspectModelCache, requestPersistentStorage } from "../lib/modelCache.js";

const INITIAL = {
  phase: "idle", // idle | loading | ready | error
  device: "wasm",
  modelId: LOCAL_MODEL.id,
  modelLabel: LOCAL_MODEL.label,
  dtype: LOCAL_MODEL.defaultDtype,
  progress: 0,
  text: "",
  detail: "",
  error: null,
  cached: false,
  cacheInfo: { supported: true, files: 0, totalMB: 0, cachedModels: {} },
  tps: null,
};

/**
 * Quietly loads the universal CPU/WASM SmolLM2-135M model in a background Web Worker
 * on page load and caches it in browser storage for fast repeat visits.
 */
export function useKevin() {
  const workerRef = useRef(null);
  const handlers = useRef(new Map());
  const nextId = useRef(1);
  const loadingRef = useRef(false);
  const [state, setState] = useState(INITIAL);

  const patch = useCallback((p) => setState((s) => ({ ...s, ...p })), []);

  const refreshCacheInfo = useCallback(async () => {
    const info = await inspectModelCache([LOCAL_MODEL.id]);
    patch({ cacheInfo: info });
    return info;
  }, [patch]);

  const failAll = useCallback((message) => {
    for (const h of handlers.current.values()) h.onError?.(message);
    handlers.current.clear();
  }, []);

  const ensureWorker = useCallback(() => {
    if (workerRef.current) return workerRef.current;
    const worker = new Worker(new URL("../worker/kevin.worker.js", import.meta.url), {
      type: "module",
    });

    worker.onmessage = ({ data }) => {
      switch (data.type) {
        case "status":
          patch({ text: data.text });
          break;
        case "progress":
          patch({
            progress: Math.max(0, Math.min(100, data.progress ?? 0)),
            detail: data.detail || "",
          });
          break;
        case "ready":
          loadingRef.current = false;
          setState((s) => ({
            ...s,
            phase: "ready",
            device: "wasm",
            modelId: data.modelId,
            modelLabel: LOCAL_MODEL.label,
            dtype: data.dtype,
            progress: 100,
            text: "",
            detail: "",
            error: null,
            cached: true,
          }));
          refreshCacheInfo();
          break;
        case "token":
          handlers.current.get(data.id)?.onToken?.(data.text);
          break;
        case "done": {
          const h = handlers.current.get(data.id);
          handlers.current.delete(data.id);
          if (data.tps) patch({ tps: data.tps });
          h?.onDone?.(data);
          break;
        }
        case "error": {
          loadingRef.current = false;
          const h = data.id != null ? handlers.current.get(data.id) : null;
          if (h) {
            handlers.current.delete(data.id);
            h.onError?.(data.message);
          } else {
            patch({ phase: "error", error: data.message, text: "" });
          }
          break;
        }
      }
    };

    worker.onerror = (e) => {
      loadingRef.current = false;
      const msg = e.message || "The local AI worker stopped unexpectedly.";
      patch({ phase: "error", error: msg });
      failAll(msg);
      worker.terminate();
      workerRef.current = null;
    };

    workerRef.current = worker;
    return worker;
  }, [patch, failAll, refreshCacheInfo]);

  const load = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;

    setState((s) => ({
      ...INITIAL,
      cacheInfo: s.cacheInfo,
      phase: "loading",
      text: "Preparing Kevin…",
    }));

    // Best-effort request to keep cached model files across visits.
    requestPersistentStorage();
    const cacheInfo = await inspectModelCache([LOCAL_MODEL.id]);
    const isAlreadyCached = Boolean(cacheInfo.cachedModels?.[LOCAL_MODEL.id]);

    setState((s) => ({
      ...s,
      cached: isAlreadyCached,
      cacheInfo,
    }));

    ensureWorker().postMessage({
      type: "load",
      modelId: LOCAL_MODEL.id,
      dtype: LOCAL_MODEL.defaultDtype,
      fallbackDtype: LOCAL_MODEL.fallbackDtype,
    });
  }, [ensureWorker]);

  // Start loading silently on page load — zero GPU probing delay.
  useEffect(() => {
    load();
  }, [load]);

  const generate = useCallback(
    ({ system, messages, options }, cbs) => {
      const id = nextId.current++;
      handlers.current.set(id, cbs);
      ensureWorker().postMessage({ type: "generate", id, system, messages, options });
      return id;
    },
    [ensureWorker]
  );

  const stop = useCallback(() => workerRef.current?.postMessage({ type: "stop" }), []);

  const clearCache = useCallback(async () => {
    await clearModelCache();
    const info = await inspectModelCache([LOCAL_MODEL.id]);
    patch({ cacheInfo: info, cached: false });
    return info;
  }, [patch]);

  useEffect(
    () => () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    },
    []
  );

  return { ...state, load, generate, stop, clearCache, refreshCacheInfo };
}
