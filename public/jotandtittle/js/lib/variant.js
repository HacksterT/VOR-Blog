// Media A/B variant resolution. Pure logic, shared by the browser and Node tests.
//
// Variant "a" = still image, variant "b" = 6-second loop.
// Precedence: ?variant= query param > stored choice (localStorage jt.v2.ab.media) > default "b".
// A valid query override is also persisted so the choice survives reloads.

export const VARIANT_STORAGE_KEY = "jt.v2.ab.media";
export const DEFAULT_VARIANT = "b";

const ALIASES = { a: "a", still: "a", b: "b", loop: "b" };

/** Map "a" | "b" | "still" | "loop" (any case, padded) to "a" | "b"; anything else to null. */
export function normalizeVariant(value) {
  if (typeof value !== "string") return null;
  return ALIASES[value.trim().toLowerCase()] ?? null;
}

export function variantToMode(variant) {
  return normalizeVariant(variant) === "a" ? "still" : "loop";
}

export function modeToVariant(mode) {
  return mode === "still" ? "a" : "b";
}

/**
 * @param {{ search?: string, stored?: string | null }} input
 *   search: location.search (with or without leading "?")
 *   stored: raw value read from localStorage (may be null or garbage)
 * @returns {{ variant: "a" | "b", source: "query" | "stored" | "default", persist: boolean }}
 *   persist is true when the caller should write `variant` back to storage.
 */
export function resolveVariant({ search = "", stored = null } = {}) {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const fromQuery = normalizeVariant(params.get("variant"));
  if (fromQuery) return { variant: fromQuery, source: "query", persist: fromQuery !== stored };

  const fromStore = normalizeVariant(stored);
  if (fromStore) return { variant: fromStore, source: "stored", persist: fromStore !== stored };

  return { variant: DEFAULT_VARIANT, source: "default", persist: false };
}

/**
 * Decide what a card actually renders. Loop requests downgrade to still under
 * reduced motion, Save-Data, or a video failure.
 * @returns {{ mode: "still" | "loop", reason: null | "reduced-motion" | "save-data" | "video-error" }}
 */
export function effectiveMode({ variant, reducedMotion = false, saveData = false, videoFailed = false }) {
  if (variantToMode(variant) === "still") return { mode: "still", reason: null };
  if (reducedMotion) return { mode: "still", reason: "reduced-motion" };
  if (saveData) return { mode: "still", reason: "save-data" };
  if (videoFailed) return { mode: "still", reason: "video-error" };
  return { mode: "loop", reason: null };
}

/** Read and persist the variant using a Storage-like object. Never throws. */
export function loadVariant(storage, search) {
  let stored = null;
  try { stored = storage?.getItem(VARIANT_STORAGE_KEY) ?? null; } catch { stored = null; }
  const result = resolveVariant({ search, stored });
  if (result.persist) saveVariant(storage, result.variant);
  return result;
}

export function saveVariant(storage, variant) {
  const v = normalizeVariant(variant);
  if (!v) return false;
  try { storage?.setItem(VARIANT_STORAGE_KEY, v); return true; } catch { return false; }
}
