/**
 * Browser Cache Storage helpers for Transformers.js on-device model weights.
 * Keeps models cached across visits and lets users inspect or clear storage.
 */

const CACHE_NAME = "transformers-cache";

export async function requestPersistentStorage() {
  try {
    if (typeof navigator !== "undefined" && navigator.storage?.persist) {
      const already = await navigator.storage.persisted?.();
      if (!already) await navigator.storage.persist();
    }
  } catch {
    /* non-fatal: browsers may deny persistence silently */
  }
}

export async function inspectModelCache(modelIds = []) {
  const empty = { supported: false, files: 0, totalMB: 0, cachedModels: {} };
  if (typeof caches === "undefined") return empty;

  try {
    const names = await caches.keys();
    const targets = names.filter((n) => n === CACHE_NAME || /transformers/i.test(n));
    if (targets.length === 0) {
      return { supported: true, files: 0, totalMB: 0, cachedModels: {} };
    }

    let files = 0;
    let totalBytes = 0;
    const cachedModels = {};

    for (const name of targets) {
      const cache = await caches.open(name);
      const requests = await cache.keys();
      for (const req of requests) {
        files += 1;
        const url = req.url || "";
        for (const id of modelIds) {
          if (id && url.includes(id)) {
            cachedModels[id] = true;
          }
        }
        try {
          const resp = await cache.match(req);
          const len = Number(resp?.headers?.get("content-length") || 0);
          if (Number.isFinite(len) && len > 0) totalBytes += len;
        } catch {
          /* ignore individual entry read errors */
        }
      }
    }

    return {
      supported: true,
      files,
      totalMB: Math.round(totalBytes / (1024 * 1024)),
      cachedModels,
    };
  } catch {
    return empty;
  }
}

export async function clearModelCache() {
  if (typeof caches === "undefined") return false;
  try {
    const names = await caches.keys();
    const targets = names.filter((n) => n === CACHE_NAME || /transformers/i.test(n));
    await Promise.all(targets.map((n) => caches.delete(n)));
    return true;
  } catch {
    return false;
  }
}
