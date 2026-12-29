// Scripture copyright notices the feed must show for the translations its
// cards quote. Pure logic: KJV and BSB (both public domain) need no notice, so a
// deck of only those returns an empty list and the footer shows nothing extra.

/** Notice text per translation, in display order: ESV, NLT, NASB, NIV. */
export const TRANSLATION_NOTICES = Object.freeze({
  ESV: "Scripture quotations marked (ESV) are from the ESV Bible (The Holy Bible, English Standard Version), copyright 2001 by Crossway, a publishing ministry of Good News Publishers. Used by permission. All rights reserved.",
  NLT: "Scripture quotations marked (NLT) are taken from the Holy Bible, New Living Translation, copyright 1996, 2004, 2015 by Tyndale House Ministries. Used by permission. All rights reserved.",
  NASB: "Scripture quotations taken from the (NASB) New American Standard Bible, Copyright 1960, 1971, 1977, 1995, 2020 by The Lockman Foundation. Used by permission. All rights reserved. www.Lockman.org",
  NIV: "Scripture quotations taken from The Holy Bible, New International Version, NIV. Copyright 1973, 1978, 1984, 2011 by Biblica, Inc. Used with permission of Zondervan. All rights reserved.",
});

/** Text inside a notice that must render as a link (Lockman asks for a clickable www.Lockman.org). */
export const NOTICE_LINKS = Object.freeze({ "www.Lockman.org": "https://www.lockman.org" });

/** @returns {string[]} one notice per translation in use that needs one, in TRANSLATION_NOTICES order */
export function translationNotices(cards) {
  const used = new Set((Array.isArray(cards) ? cards : []).map((c) => c?.translation));
  return Object.keys(TRANSLATION_NOTICES).filter((t) => used.has(t)).map((t) => TRANSLATION_NOTICES[t]);
}

/**
 * Split a notice into plain-text and link segments, so the page can build the
 * link with DOM calls instead of innerHTML.
 * @returns {Array<string | {text: string, href: string}>}
 */
export function noticeSegments(notice) {
  const out = [];
  let rest = String(notice ?? "");
  for (;;) {
    let hit = null;
    for (const [text, href] of Object.entries(NOTICE_LINKS)) {
      const at = rest.indexOf(text);
      if (at >= 0 && (!hit || at < hit.at)) hit = { at, text, href };
    }
    if (!hit) break;
    if (hit.at > 0) out.push(rest.slice(0, hit.at));
    out.push({ text: hit.text, href: hit.href });
    rest = rest.slice(hit.at + hit.text.length);
  }
  if (rest) out.push(rest);
  return out;
}

/** Full names of the translations a card can quote. */
export const TRANSLATION_NAMES = Object.freeze({
  KJV: "King James Version (public domain)",
  BSB: "Berean Standard Bible (public domain)",
  ESV: "English Standard Version",
  NLT: "New Living Translation",
  NASB: "New American Standard Bible",
  NIV: "New International Version",
});

/** The work a commentator's quotes come from, by the slug in a card's author: tag. */
export const COMMENTATOR_WORKS = Object.freeze({
  "charles-bridges": "Charles Bridges, An Exposition of the Book of Proverbs (1846)",
});

const titleCase = (slug) => slug.split("-").filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");

/**
 * The sources the cards draw on, for the Sources list: the translations they
 * quote (in first-seen order) and the commentators named in their author: tags
 * (sorted), each as display text.
 * @returns {{translations: string[], commentators: string[]}}
 */
export function cardSources(cards) {
  const list = Array.isArray(cards) ? cards : [];
  const translations = [...new Set(list.map((c) => c?.translation).filter((t) => typeof t === "string" && t))].map((t) => TRANSLATION_NAMES[t] ?? t);
  const slugs = new Set();
  for (const c of list) for (const tag of Array.isArray(c?.tags) ? c.tags : []) {
    if (typeof tag === "string" && /^author:[a-z0-9-]+$/.test(tag)) slugs.add(tag.slice(7));
  }
  const commentators = [...slugs].map((s) => COMMENTATOR_WORKS[s] ?? titleCase(s)).filter(Boolean).sort();
  return { translations, commentators };
}
