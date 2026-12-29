// Local-first reader state in localStorage key jt.v2.state. Pure logic with an
// injected Storage-like object; falls back to memory when storage is missing,
// full, blocked, or holds corrupt JSON.
//
// nextSteps maps cardId -> YYYY-MM-DD and drives the "Committed for Today" UI
// (it lapses at local midnight). commitmentLog is the durable history of those
// commitments: one entry per card per local day, kept after the day lapses so a
// later Monthly Progress Feedback can read it. readDays is the sorted list of
// distinct local days the feed was opened; it only grows, and nothing reads it
// as a run or a gap. Nothing here leaves the browser.

export const STATE_STORAGE_KEY = "jt.v2.state";

export function emptyState() {
  return { votes: {}, saved: [], nextSteps: {}, commitmentLog: [], readDays: [], pwaDismissed: false };
}

const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const OUTCOME_RE = /^outcome:[a-z0-9]+(-[a-z0-9]+)*$/;
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

/** A valid commitmentLog entry, copied field by field, or null if any field is corrupt. */
function normalizeCommitment(e) {
  if (!isObj(e)) return null;
  const { cardId, committedAt, day, theme, outcomes } = e;
  if (typeof cardId !== "string" || !cardId) return null;
  if (typeof committedAt !== "string" || !ISO_RE.test(committedAt) || Number.isNaN(Date.parse(committedAt))) return null;
  if (typeof day !== "string" || !DAY_RE.test(day)) return null;
  if (typeof theme !== "string") return null;
  if (!Array.isArray(outcomes) || !outcomes.every((t) => typeof t === "string" && OUTCOME_RE.test(t))) return null;
  return { cardId, committedAt, day, theme, outcomes: [...new Set(outcomes)] };
}

/** Distinct YYYY-MM-DD strings from a list, sorted ascending; [] for anything but an array. */
function normalizeDays(list) {
  return Array.isArray(list) ? [...new Set(list.filter((day) => typeof day === "string" && DAY_RE.test(day)))].sort() : [];
}

/** Theme id and outcome:* tags of a card, as recorded with a Next Step commitment. */
export function commitmentDetails(card) {
  const theme = typeof card?.theme === "string" ? card.theme : typeof card?.themeId === "string" ? card.themeId : "";
  const tags = Array.isArray(card?.tags) ? card.tags : [];
  return { theme, outcomes: [...new Set(tags.filter((t) => typeof t === "string" && OUTCOME_RE.test(t)))] };
}

export function normalizeState(raw) {
  const s = emptyState();
  if (!isObj(raw)) return s;
  if (isObj(raw.votes)) {
    for (const [id, dir] of Object.entries(raw.votes)) {
      if (dir === "up" || dir === "down") s.votes[id] = dir;
    }
  }
  if (Array.isArray(raw.saved)) {
    s.saved = [...new Set(raw.saved.filter((id) => typeof id === "string" && id))];
  }
  if (isObj(raw.nextSteps)) {
    for (const [id, day] of Object.entries(raw.nextSteps)) {
      if (typeof day === "string" && DAY_RE.test(day)) s.nextSteps[id] = day;
    }
  }
  if (Array.isArray(raw.commitmentLog)) {
    const seen = new Set();
    for (const entry of raw.commitmentLog) {
      const c = normalizeCommitment(entry);
      if (!c) continue;
      const key = `${c.cardId}\u0000${c.day}`;
      if (seen.has(key)) continue;
      seen.add(key);
      s.commitmentLog.push(c);
    }
  }
  s.readDays = normalizeDays(raw.readDays);
  s.pwaDismissed = raw.pwaDismissed === true;
  return s;
}

/** Local calendar day as YYYY-MM-DD. */
export function localDay(date = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

/**
 * What one card shows from a store: its vote, Saved and Committed for Today, as one comparable
 * string. The landing preview re-renders its card only when this changes.
 */
export function cardStateKey(store, cardId) {
  return `${store.voteOf(cardId) ?? ""}|${store.isSaved(cardId)}|${store.isCommittedToday(cardId)}`;
}

export function createStore(storage, { now = () => new Date() } = {}) {
  /**
   * The stored state, normalized: empty when the key is missing or holds
   * corrupt JSON; undefined when storage is missing or getItem throws.
   */
  function readStored() {
    if (!storage) return undefined;
    let raw;
    try { raw = storage.getItem(STATE_STORAGE_KEY); } catch { return undefined; }
    if (!raw) return emptyState();
    try { return normalizeState(JSON.parse(raw)); } catch { return emptyState(); }
  }

  let state = readStored() ?? emptyState();

  const listeners = new Set();

  function notify() {
    for (const fn of listeners) fn(state);
  }

  function commit() {
    try { storage?.setItem(STATE_STORAGE_KEY, JSON.stringify(state)); } catch { /* memory only */ }
    notify();
  }

  return {
    get: () => state,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },

    /** Thumbs up / down are mutually exclusive; voting the same way again clears the vote. */
    vote(cardId, dir) {
      if (dir !== "up" && dir !== "down") return state.votes[cardId] ?? null;
      if (state.votes[cardId] === dir) delete state.votes[cardId];
      else state.votes[cardId] = dir;
      commit();
      return state.votes[cardId] ?? null;
    },
    voteOf: (cardId) => state.votes[cardId] ?? null,

    toggleSave(cardId) {
      const has = state.saved.includes(cardId);
      state.saved = has ? state.saved.filter((id) => id !== cardId) : [...state.saved, cardId];
      commit();
      return !has;
    },
    removeSaved(cardId) {
      state.saved = state.saved.filter((id) => id !== cardId);
      commit();
    },
    isSaved: (cardId) => state.saved.includes(cardId),

    /**
     * Next Step commitment is "for today": it lapses at local midnight.
     * Turning it on also appends { cardId, committedAt, day, theme, outcomes } to
     * commitmentLog (at most one entry per card per day); turning it off the same
     * day withdraws that day's entry. Earlier days' entries are never touched.
     * `details` is commitmentDetails(card).
     */
    toggleNextStep(cardId, details = {}) {
      const at = now();
      const today = localDay(at);
      const sameEntry = (e) => e.cardId === cardId && e.day === today;
      if (state.nextSteps[cardId] === today) {
        delete state.nextSteps[cardId];
        state.commitmentLog = state.commitmentLog.filter((e) => !sameEntry(e));
      } else {
        state.nextSteps[cardId] = today;
        if (!state.commitmentLog.some(sameEntry)) {
          const entry = normalizeCommitment({
            cardId,
            committedAt: at.toISOString(),
            day: today,
            theme: typeof details.theme === "string" ? details.theme : "",
            outcomes: Array.isArray(details.outcomes) ? details.outcomes.filter((t) => typeof t === "string" && OUTCOME_RE.test(t)) : [],
          });
          if (entry) state.commitmentLog.push(entry);
        }
      }
      commit();
      return state.nextSteps[cardId] === today;
    },
    isCommittedToday: (cardId) => state.nextSteps[cardId] === localDay(now()),
    commitmentHistory: () => state.commitmentLog.map((e) => ({ ...e, outcomes: [...e.outcomes] })),

    /**
     * Record today's local day as a day the feed was opened. Commits only when
     * the list grows. A feed tab can call this on resume long after it loaded,
     * so it starts from the stored state (another tab's votes, saves and
     * commitments) and merges the days, rather than writing its own stale copy.
     * When the key is gone (another tab cleared this device's data), it starts
     * from an empty state, so nothing cleared is written back.
     */
    markDayRead() {
      const today = localDay(now());
      let stored = null;
      let cleared = false;
      try {
        const raw = storage ? storage.getItem(STATE_STORAGE_KEY) : undefined;
        if (raw === null) cleared = true;
        else if (typeof raw === "string") {
          const parsed = JSON.parse(raw);
          if (isObj(parsed)) stored = parsed;
        }
      } catch { /* memory only */ }
      if (cleared) {
        if (state.readDays.includes(today)) return state.readDays.length;
        state = emptyState();
        state.readDays = [today];
        commit();
        return state.readDays.length;
      }
      const days = normalizeDays([...state.readDays, ...normalizeDays(stored?.readDays), today]);
      if (days.length !== state.readDays.length) {
        if (stored) state = normalizeState(stored);
        state.readDays = days;
        commit();
      }
      return state.readDays.length;
    },
    daysRead: () => state.readDays.length,

    /**
     * Take in the stored state another tab wrote (or cleared), normalized as on
     * load, and notify subscribers. Never writes: a write would fire a storage
     * event in the other tab. With no readable storage the memory state stays.
     */
    reload() {
      const stored = readStored();
      if (!stored) return;
      state = stored;
      notify();
    },

    dismissInstallHint() { state.pwaDismissed = true; commit(); },
  };
}
