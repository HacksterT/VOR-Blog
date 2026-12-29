// Jot & Tittle landing page, served from voiceofrepentance.com/jotandtittle. Moved from the
// jot-and-tittle repo (public/js/landing.js) without its session, membership and service worker
// parts, which belong to the app at jottittle.app.

import { el, icon } from "./dom.js";
import { translationNotices, noticeSegments } from "./lib/attribution.js";
import { setupGoDeeperForm } from "./goDeeper.js";
import { cardStateKey, commitmentDetails, createStore, STATE_STORAGE_KEY } from "./lib/store.js";
import { loadVariant, saveVariant, variantToMode, effectiveMode } from "./lib/variant.js";
import { shareUrl } from "./lib/share.js";

const APP_ORIGIN = "https://jottittle.app";

const TYPE_META = {
  scripture_application: { cls: "type-scripture", icon: "book" },
  commentator_pearl: { cls: "type-commentator", icon: "quill" },
  prayer_next_step: { cls: "type-prayer", icon: "spark" },
};

const $ = (id) => document.getElementById(id);
// The preview card is taller than a feed media stage, so a lower share of it on screen counts as visible.
const VISIBLE_RATIO = 0.25;

function usableStorage() {
  try {
    const s = window.localStorage;
    s.setItem("__jt_probe__", "1");
    s.removeItem("__jt_probe__");
    return s;
  } catch {
    return null;
  }
}

const local = usableStorage();
const store = createStore(local);
let variant = loadVariant(local, location.search).variant;
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const saveData = navigator.connection?.saveData === true;

// cards.json media paths are relative ("media/..."); make them root-relative.
const asset = (p) => (p && !/^(https:|\/)/.test(p) ? `/${p}` : p);

// ======================================================= CARD PREVIEWS =====
// Two independent card previews share this code, each with its own cards, index, slide state and
// height: the hero's three sample cards (#heroCard, from cards.json, with the production media, on
// the reader's real store) and How It Works' three template cards (#howCard, the static
// TEMPLATE_CARDS below, with a drawn stage, on a memory-only demo store).
function makePreview({ articleId, store, stage, body, tabs }) {
  return { articleId, store, stage, body, tabs, cards: [], index: 0, video: null, soundBtn: null, observer: null, visible: true, failed: new Set(), slide: null };
}

// The hero loop's sound preference: one page-level value, in memory only. It is never written to
// localStorage (not jt.v2.sound, not jt.v2.state), so every visit to the landing page starts muted.
// While it is on, each loop the reader moves to (Click for Scroll, tabs, Still / 6s back to the loop)
// starts with sound.
let soundOn = false;

const hero = makePreview({ articleId: "heroCard", store, stage: mediaStage, body: previewBody, tabs: true });
// The template cards are demos: createStore(null) has no storage, so their Helpful, Save and Next
// Step toggle in memory only and never touch localStorage["jt.v2.state"] (the hero's and the feed's state).
const how = makePreview({ articleId: "howCard", store: createStore(null), stage: templateStage, body: templateBody, tabs: false });

function previewMode(preview, card) {
  return effectiveMode({
    variant,
    reducedMotion: reducedMotionQuery.matches,
    saveData,
    videoFailed: preview.failed.has(card.id),
  });
}

function mediaStage(preview, card) {
  const stage = el("div", { class: "media-stage" });
  const { mode, reason } = previewMode(preview, card);
  const note = $("lpStageNote");
  note.textContent =
    variantToMode(variant) === "loop" && reason === "reduced-motion" ? "Reduce Motion is on, so the preview stays still."
    : variantToMode(variant) === "loop" && reason === "save-data" ? "Data Saver is on, so the preview stays still."
    : "";

  if (mode === "still") {
    stage.append(el("img", { src: asset(card.media.still), alt: card.media.alt, width: "1280", height: "720", decoding: "async" }));
    preview.video = null;
    preview.soundBtn = null;
    return stage;
  }

  const video = document.createElement("video");
  for (const attr of ["autoplay", "muted", "loop", "playsinline", "disablepictureinpicture"]) video.setAttribute(attr, "");
  video.setAttribute("preload", "metadata");
  video.setAttribute("poster", asset(card.media.poster || card.media.still));
  video.setAttribute("aria-label", card.media.alt);
  video.defaultMuted = true;
  video.muted = true;
  video.playsInline = true;
  const blobSrc = heroLoops.get(card.id);
  const source = el("source", { src: blobSrc ?? asset(card.media.video), type: "video/mp4" });
  const fail = () => {
    if (!stage.isConnected || stage.closest(".lp-slide-out") || preview.failed.has(card.id)) return;
    if (blobSrc) {
      stopHeroBuffering();
      renderPreview(preview);
      return;
    }
    preview.failed.add(card.id);
    renderPreview(preview);
  };
  source.addEventListener("error", fail);
  video.addEventListener("error", fail);
  video.append(source);

  const bar = el("div", { class: "loop-progress-bar" });
  // A card sliding out keeps its video only until the slide ends; its events must not touch the new card.
  const outgoing = () => Boolean(stage.closest(".lp-slide-out"));
  const article = () => stage.closest(".lesson-card");
  video.addEventListener("playing", () => { if (outgoing()) return; article()?.classList.add("is-playing"); tickProgress(video, bar); bufferHeroLoops(preview); });
  video.addEventListener("pause", () => {
    if (outgoing()) return;
    article()?.classList.remove("is-playing");
    // Some browsers pause an unmuted loop instead of rejecting play(): go back to muted playback.
    if (!video.muted && video === preview.video && preview.visible && !document.hidden) refuseSound(preview, video);
  });

  stage.append(
    video,
    el("span", { class: "loop-badge", "aria-hidden": "true" }, el("span", { class: "loop-dot" }), "6s loop"),
    el("div", { class: "loop-progress", "aria-hidden": "true" }, bar),
  );
  // The feed's sound button (same markup and .sound-toggle styles from app.css, bottom left, clear of
  // the top-left loop badge and the bottom-edge progress bar), for a loop that has an audio track.
  preview.soundBtn = null;
  if (card.media.hasAudio !== false) {
    const soundBtn = el(
      "button",
      { type: "button", class: "sound-toggle", "aria-pressed": "false", "aria-label": "Sound", onclick: () => onSoundTap(preview) },
      icon("soundOff"),
      icon("soundOn"),
      el("span", { class: "sound-label", "aria-hidden": "true" }, "Sound off"),
    );
    stage.append(soundBtn);
    preview.soundBtn = soundBtn;
  }
  preview.video = video;
  return stage;
}

// The hero's other loops, buffered once the first one plays (Troy's direction, 2026-12-26), so
// Click for Scroll or a tab shows the next loop at once instead of waiting on R2: each is fetched
// whole, the next card first, one at a time, and played from a blob: URL by every later render. There
// are only three samples (about 2 MB in all), so nothing is released. A failed fetch leaves that card
// streaming as before; Still mode, Save-Data and reduced motion never play a loop, so never buffer.
const heroLoops = new Map(); // card id -> blob: URL
let heroBuffering = false;
// A browser that will not play a loop from a blob: URL (seen on iPhone Safari, 2026-12-26): the first
// buffered loop that fails frees them all and the hero streams every loop for the rest of the visit.
let heroBlobsOff = false;

function stopHeroBuffering() {
  heroBlobsOff = true;
  for (const url of heroLoops.values()) URL.revokeObjectURL(url);
  heroLoops.clear();
}

async function bufferHeroLoops(preview) {
  if (heroBuffering || heroBlobsOff || preview !== hero) return;
  heroBuffering = true;
  const n = preview.cards.length;
  for (let step = 1; step < n; step++) {
    const card = preview.cards[(preview.index + step) % n];
    if (heroLoops.has(card.id) || previewMode(preview, card).mode === "still") continue;
    try {
      const res = await fetch(asset(card.media.video));
      if (!res.ok) continue;
      const blob = await res.blob();
      if (heroBlobsOff) return;
      heroLoops.set(card.id, URL.createObjectURL(blob));
    } catch {
      // that loop streams from the network as before
    }
  }
}

// The current loop plays with sound only while the preference is on and the card has an audio track.
const wantsSound = (preview) => soundOn && preview.soundBtn !== null;

function syncSoundButton(preview) {
  const btn = preview.soundBtn;
  if (!btn) return;
  const on = wantsSound(preview) && preview.video?.muted === false;
  btn.setAttribute("aria-pressed", String(on));
  btn.querySelector(".sound-label").textContent = on ? "Sound on" : "Sound off";
}

// The browser refused unmuted playback (play() rejected or it paused the loop): keep looping muted,
// never fall back to the still, and show the button as off. The next tap is a gesture and retries.
function refuseSound(preview, video) {
  soundOn = false;
  video.muted = true;
  syncSoundButton(preview);
  if (video !== preview.video || !preview.visible || document.hidden) return;
  video.play()?.catch((err) => {
    if (err?.name === "NotAllowedError" && video === preview.video) {
      preview.failed.add(preview.cards[preview.index].id);
      renderPreview(preview);
    }
  });
}

// A tap is a user gesture, so play() right after unmuting is allowed in every current browser.
function onSoundTap(preview) {
  soundOn = !soundOn;
  syncPreviewPlayback(preview);
}

function tickProgress(video, bar) {
  const step = () => {
    if (video.duration > 0) bar.style.transform = `scaleX(${Math.min(1, video.currentTime / video.duration)})`;
    if (!video.paused && video.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function syncPreviewPlayback(preview) {
  const video = preview.video;
  if (!video) return;
  if (preview.visible && !document.hidden) {
    const unmuted = wantsSound(preview);
    video.muted = !unmuted;
    syncSoundButton(preview);
    video.play()?.catch((err) => {
      if (err?.name !== "NotAllowedError" || video !== preview.video) return;
      // Refused with sound: retry muted. Refused even muted (iOS Low Power Mode): show the still.
      if (unmuted) refuseSound(preview, video);
      else {
        preview.failed.add(preview.cards[preview.index].id);
        renderPreview(preview);
      }
    });
  } else if (!video.paused) {
    video.pause();
  }
}

function nextStepButton(preview, card) {
  const done = preview.store.isCommittedToday(card.id);
  const btn = el(
    "button",
    { type: "button", class: "next-step-btn", "aria-pressed": String(done) },
    el("span", { class: "step-check", "aria-hidden": "true" }, done ? "✓" : ""),
    el(
      "span",
      { class: "step-text" },
      el("span", { class: "step-kicker" }, done ? "Next Step · Committed for Today" : "Next Step · Tap to Commit"),
      el("span", { class: "step-copy" }, card.nextStep),
    ),
  );
  btn.addEventListener("click", () => preview.store.toggleNextStep(card.id, commitmentDetails(card)));
  return btn;
}

function previewBody(preview, card) {
  if (card.cardType === "scripture_application") {
    return [
      el("blockquote", { class: "verse-strip" }, el("p", { class: "verse-text" }, `"${card.verseText}"`), el("footer", { class: "verse-cite" }, `${card.reference} (${card.translation})`)),
      card.body?.[0] ? el("div", { class: "prose-stack" }, el("p", {}, card.body[0])) : null,
    ];
  }
  if (card.cardType === "commentator_pearl") {
    return [
      el("div", { class: "verse-compact" }, el("span", { class: "verse-compact-ref" }, `${card.reference} (${card.translation})`), ` "${card.verseText}"`),
      el("div", { class: "pearl-box" }, el("div", { class: "pearl-header" }, icon("pearl"), "The Pearl"), el("p", { class: "pearl-text" }, card.pearl)),
    ];
  }
  return [
    el("div", { class: "prayer-box" }, el("div", { class: "prayer-label" }, card.prayerLabel || "Pray This Before You Reply"), el("p", { class: "prayer-text" }, card.prayer)),
    nextStepButton(preview, card),
  ];
}

// ---------------------------------------------------- HOW IT WORKS CARDS --
// How It Works explains the card template with three demo cards in the same card format, one per
// type in that type's colours. Static copy: every part names what that slot does on a real card.
const TEMPLATE_CARDS = [
  {
    id: "template-scripture-application",
    cardType: "scripture_application",
    cardTypeLabel: "Scripture + Application",
    pill: "The Word",
    headline: "It opens with the Word itself",
    visual: "A 6-second loop or a calm still sets the scene",
    verse: "One passage of Scripture, quoted in full, so God's Word always speaks first.",
    verseLabel: "The Verse · in a trusted translation",
    application: "Then the Application: a few plain-English lines on what this verse asks of you today.",
  },
  {
    id: "template-commentator-pearl",
    cardType: "commentator_pearl",
    cardTypeLabel: "Commentator + Pearl",
    pill: "The Wisdom",
    commentator: { initials: "CB", name: "Charles Bridges", year: "1846", work: "Exposition of the Book of Proverbs" },
    headline: "Then a classic teacher opens it up",
    visual: "Each card's own art draws the idea before you read a word",
    insightLabel: "The Insight",
    insight: "A trusted teacher from church history shows what generations of believers have seen in the same verse.",
    pearl: "One line distilled from that wisdom, small enough to carry with you all day.",
  },
  {
    id: "template-prayer-next-step",
    cardType: "prayer_next_step",
    cardTypeLabel: "Prayer + Next Step",
    pill: "The Response",
    headline: "And it ends in prayer, then action",
    visual: "A quiet image to hold the moment before you pray",
    prayerLabel: "The Prayer",
    prayer: "A short prayer that turns the lesson into a conversation with God.",
    nextStep: "One small action for today. Tap to commit, and carry the lesson into your day.",
  },
];

// A drawn stage in the card's colours in place of the media: the type icon and what the visual does.
function templateStage(_preview, card) {
  return el(
    "div",
    { class: "media-stage lp-template-stage" },
    el(
      "div",
      { class: "lp-template-visual" },
      el("span", { class: "lp-template-icon", "aria-hidden": "true" }, icon(TYPE_META[card.cardType].icon)),
      el("span", { class: "lp-template-label" }, "The Visual"),
      el("span", { class: "lp-template-caption" }, card.visual),
    ),
  );
}

function templateBody(preview, card) {
  if (card.cardType === "scripture_application") {
    return [
      el("blockquote", { class: "verse-strip" }, el("p", { class: "verse-text" }, card.verse), el("footer", { class: "verse-cite" }, card.verseLabel)),
      el("div", { class: "prose-stack" }, el("p", {}, card.application)),
    ];
  }
  if (card.cardType === "commentator_pearl") {
    return [
      el("div", { class: "verse-compact" }, el("span", { class: "verse-compact-ref" }, card.insightLabel), ` ${card.insight}`),
      el("div", { class: "pearl-box" }, el("div", { class: "pearl-header" }, icon("pearl"), "The Pearl"), el("p", { class: "pearl-text" }, card.pearl)),
    ];
  }
  return [
    el("div", { class: "prayer-box" }, el("div", { class: "prayer-label" }, card.prayerLabel), el("p", { class: "prayer-text" }, card.prayer)),
    nextStepButton(preview, card),
  ];
}

// The thumb column, as on the feed card (Troy's direction, 2026-12-26): icon-only thumbs up on top,
// then Save and Share, stacked at the right of the card body.
function previewThumbs(preview, card) {
  const helpful = preview.store.voteOf(card.id) === "up";
  const saved = preview.store.isSaved(card.id);
  return el(
    "div",
    { class: "thumb-column" },
    el("button", { type: "button", class: "action-btn thumb-btn", "aria-pressed": String(helpful), "aria-label": "Helpful", dataset: { vote: "up" }, onclick: () => preview.store.vote(card.id, "up") }, icon("up")),
    el("button", { type: "button", class: "action-btn thumb-btn", "aria-pressed": String(saved), "aria-label": saved ? "Saved" : "Save", dataset: { action: "save" }, onclick: () => preview.store.toggleSave(card.id) }, icon("save")),
    el("button", { type: "button", class: "action-btn thumb-btn", "aria-label": "Share card", dataset: { action: "share" }, onclick: () => sharePreviewCard(card) }, icon("share")),
  );
}

// A sample card shares its own page (/c/<id>), as in the feed; a How It Works demo card has no page,
// so it shares the landing page. The share sheet, else the clipboard, with the result read out in
// the page's live region; nothing is sent anywhere.
async function sharePreviewCard(card) {
  const url = card.id.startsWith("template-") ? `${location.origin}/jotandtittle` : shareUrl(APP_ORIGIN, card.id);
  if (navigator.share) {
    try {
      await navigator.share({ title: `${card.headline} | Jot & Tittle`, url });
      return;
    } catch (err) {
      if (err?.name === "AbortError") return; // reader closed the share sheet
    }
  }
  let copied = false;
  try {
    await navigator.clipboard.writeText(url);
    copied = true;
  } catch {
    copied = false;
  }
  announce(copied ? "Card link copied" : `Copy this link: ${url}`);
}

let announcer = null;
function announce(message) {
  if (!announcer) {
    announcer = el("p", { class: "visually-hidden", role: "status", "aria-live": "polite" });
    document.body.append(announcer);
  }
  announcer.textContent = "";
  requestAnimationFrame(() => { announcer.textContent = message; });
}

// The card footer: only the Click for Scroll control now that Helpful and Save sit in the thumb column.
function previewFooter(preview) {
  const n = preview.cards.length;
  return el(
    "div",
    { class: "actions-bar" },
    // Scroll the preview like the feed: the up arrow goes back, the label and down arrow go on, wrapping both ways.
    el(
      "div",
      { class: "lp-scroll" },
      el("button", { type: "button", class: "lp-scroll-prev", "aria-label": "Previous card", dataset: { scroll: "prev" }, onclick: () => selectCard(preview, (preview.index - 1 + n) % n, false, -1) }, icon("chevronUp")),
      el(
        "button",
        { type: "button", class: "lp-scroll-next", dataset: { scroll: "next" }, onclick: () => selectCard(preview, (preview.index + 1) % n, false, 1) },
        // Mouse words above 760px, touch words below (landing.css shows one); the hidden one is out of
        // the accessibility tree, so the name is "Click for Scroll, next card" or "Tap for next card".
        el("span", { class: "lp-scroll-click" }, el("span", { class: "lp-scroll-label" }, "Click for Scroll"), el("span", { class: "visually-hidden" }, ", next card")),
        el("span", { class: "lp-scroll-label lp-scroll-tap" }, "Tap for next card"),
        icon("chevronDown"),
      ),
    ),
  );
}

// A card change slides vertically like a feed scroll: forward pushes the old card up and out while
// the new one rises from below, backward the reverse. Re-renders that are not a card change never slide.
const SLIDE_MS = 360;
const SLIDE_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

function endSlide(preview) {
  const current = preview.slide;
  if (!current) return;
  preview.slide = null;
  for (const anim of current.animations) anim.cancel();
  current.outgoing.remove();
}

function slide(preview, article, oldChildren, oldClass, direction) {
  // The outgoing layer keeps the old card's own type class (and so its colours), sits out of flow on
  // top of the article and is removed when the slide ends. Its video is paused and its media events
  // are ignored (mediaStage checks for .lp-slide-out).
  const outgoing = el("div", { class: `${oldClass} lp-slide-out`, "aria-hidden": "true" });
  outgoing.inert = true;
  outgoing.append(...oldChildren);
  for (const video of outgoing.querySelectorAll("video")) video.pause();
  article.append(outgoing);
  if (typeof article.animate !== "function") {
    outgoing.remove();
    return;
  }
  const distance = Math.max(article.clientHeight, outgoing.offsetHeight);
  const timing = { duration: SLIDE_MS, easing: SLIDE_EASE };
  const animations = [outgoing.animate([{ transform: "translateY(0)" }, { transform: `translateY(${-direction * distance}px)` }], timing)];
  // The footer strip (Click for Scroll) never moves: every card has the same height, so
  // the incoming footer is already in place and the slide passes under it. A rapid second click lands
  // on the control again, never on whatever card content is sliding past.
  const incoming = [...article.children].flatMap((child) =>
    child === outgoing ? []
    : child.classList.contains("card-body") ? [...child.children].filter((part) => !part.classList.contains("actions-bar"))
    : [child]);
  for (const part of incoming) animations.push(part.animate([{ transform: `translateY(${direction * distance}px)` }, { transform: "translateY(0)" }], timing));
  const current = { outgoing, animations };
  preview.slide = current;
  animations[0].onfinish = () => { if (preview.slide === current) endSlide(preview); };
}

// A card's children inside the article. The live render passes the preview's stage (mediaStage for
// the hero, templateStage for How It Works); the height probe passes a bare stage, which keeps the
// same 16:9 box without loading media.
function cardChildren(preview, card, stage) {
  const meta = TYPE_META[card.cardType];
  // replaceChildren would print a literal "null", so drop the empty byline slot first.
  return [
    el("div", { class: "card-top-bar" }, el("span", { class: "type-badge" }, icon(meta.icon), card.cardTypeLabel), el("span", { class: "ref-pill" }, card.pill ?? `${card.referenceShort} · ${card.translation}`)),
    card.commentator
      ? el(
          "div",
          { class: "byline-row" },
          el("span", { class: "avatar-monogram", "aria-hidden": "true" }, card.commentator.initials),
          el("div", { class: "byline-text" }, el("strong", {}, card.commentator.name), el("span", { class: "byline-sub" }, `${card.commentator.year} · ${card.commentator.work}`)),
        )
      : null,
    stage,
    el(
      "div",
      { class: "card-body" },
      el("div", { class: "lp-card-row" }, el("div", { class: "card-main" }, el("h3", { class: "card-headline" }, card.headline), preview.body(preview, card)), previewThumbs(preview, card)),
      previewFooter(preview),
    ),
  ].filter(Boolean);
}

// One height for every card in a preview: the tallest of its three at the current width, so the
// footer and its Click for Scroll control sit at the same place on each card and never move out from
// under the pointer. Each card is built into a hidden probe of the article's exact width, measured and
// removed in the same task (nothing paints). renderPreview calls it, so a store change (Saved,
// Committed for Today), Still / 6s or a video fallback re-measures; a resize does too, debounced.
function fitPreviewHeight(preview) {
  const article = $(preview.articleId);
  if (preview.cards.length === 0 || !article?.isConnected) return;
  const probe = el("div", { class: "lp-height-probe", "aria-hidden": "true" });
  probe.inert = true;
  probe.style.width = `${article.getBoundingClientRect().width}px`;
  const clones = preview.cards.map((card) => el("div", { class: `lesson-card ${TYPE_META[card.cardType].cls} lp-preview-card` }, cardChildren(preview, card, el("div", { class: "media-stage" }))));
  probe.append(...clones);
  article.after(probe);
  const tallest = Math.max(...clones.map((clone) => clone.getBoundingClientRect().height));
  probe.remove();
  article.style.minHeight = `${Math.ceil(tallest)}px`;
}

function fitAllPreviews() {
  fitPreviewHeight(hero);
  fitPreviewHeight(how);
}

// Only a width change can change the card heights. A phone's address bar showing or hiding during a
// page scroll fires resize with the same width, so that skips the re-measure and scrolling stays layout-free.
const RESIZE_DEBOUNCE_MS = 150;
let resizeTimer = 0;
let lastResizeWidth = window.innerWidth;
function onPreviewResize() {
  if (window.innerWidth === lastResizeWidth) return;
  lastResizeWidth = window.innerWidth;
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(fitAllPreviews, RESIZE_DEBOUNCE_MS);
}

// A store notification that leaves the previewed card's vote, Saved and Committed for Today
// unchanged (another tab's change to a different card, or a reload of identical state) skips the
// re-render, so the hero loop does not restart.
function renderOnStateChange(preview) {
  const card = preview.cards[preview.index];
  if (card && cardStateKey(preview.store, card.id) !== preview.stateKey) renderPreview(preview);
}

// Another tab's change to jt.v2.state (a clear on /account included) is taken in with store.reload(),
// which never writes, as in the feed's setupStateSync: the next vote, save or Next Step here then
// writes nothing cleared back.
function setupStateSync() {
  window.addEventListener("storage", (e) => {
    if (e.key === STATE_STORAGE_KEY || e.key === null) hero.store.reload();
  });
}

// Every call that is not a card change (store update, Still / 6s, reduced-motion change, video
// fallback) renders in place; only selectCard passes a direction (1 forward, -1 backward).
function renderPreview(preview, direction = 0) {
  const card = preview.cards[preview.index];
  if (!card) return;
  endSlide(preview);
  const meta = TYPE_META[card.cardType];
  const article = $(preview.articleId);
  const active = document.activeElement;
  const focusInside = article.contains(active);
  const focusKey = active?.dataset?.vote ? "vote" : active?.dataset?.action ?? active?.dataset?.scroll ?? (active?.classList?.contains("next-step-btn") ? "step" : null);
  const sliding = direction === 1 || direction === -1;
  const oldClass = article.className;
  const oldChildren = sliding ? [...article.children] : [];

  article.className = `lesson-card ${meta.cls} lp-preview-card`;
  article.dataset.cardType = card.cardType;
  if (preview.tabs) {
    article.dataset.translation = card.translation ?? "KJV";
    article.setAttribute("aria-labelledby", `lpTab${preview.index}`);
  } else {
    article.setAttribute("aria-label", `${card.cardTypeLabel}, card ${preview.index + 1} of ${preview.cards.length}`);
  }
  preview.stateKey = cardStateKey(preview.store, card.id);
  article.replaceChildren(...cardChildren(preview, card, preview.stage(preview, card)));
  fitPreviewHeight(preview);
  if (sliding && oldChildren.length > 0) slide(preview, article, oldChildren, oldClass, direction);

  // Re-rendering on a state change or a card change must not drop keyboard focus.
  if (focusInside && focusKey) {
    const selector = { vote: "[data-vote]", save: '[data-action="save"]', share: '[data-action="share"]', step: ".next-step-btn", prev: '[data-scroll="prev"]', next: '[data-scroll="next"]' }[focusKey];
    article.querySelector(`:scope > :not(.lp-slide-out) ${selector}`)?.focus({ preventScroll: true });
  }
  syncPreviewPlayback(preview);
}

function selectCard(preview, index, moveFocus = false, direction = Math.sign(index - preview.index)) {
  if (index === preview.index) {
    if (moveFocus && preview.tabs) document.getElementById(`lpTab${index}`)?.focus();
    return;
  }
  preview.index = index;
  if (preview.tabs) {
    document.querySelectorAll(".lp-tab").forEach((tab) => {
      const on = Number(tab.dataset.cardIndex) === index;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      if (on && moveFocus) tab.focus();
    });
  }
  renderPreview(preview, direction);
}

function syncModeButtons() {
  const mode = variantToMode(variant);
  document.querySelectorAll(".lp-mode-btn").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.mode === mode)));
}

// Copyright notices for the translations the sample cards quote, in the footer (the feed's own text
// from lib/attribution.js; KJV needs none, so a KJV-only set leaves the slot hidden).
function renderTranslationNotices(cards) {
  const notices = translationNotices(cards);
  document.querySelectorAll("[data-translation-notices]").forEach((node) => {
    node.replaceChildren(...notices.map((text) => el("p", { class: "translation-notice" }, noticeSegments(text).map(
      (part) => (typeof part === "string" ? part : el("a", { href: part.href, target: "_blank", rel: "noopener" }, part.text)),
    ))));
    node.hidden = notices.length === 0;
  });
}

async function setupHeroPreview() {
  const tabs = [...document.querySelectorAll(".lp-tab")];
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => selectCard(hero, i));
    tab.addEventListener("keydown", (e) => {
      const delta = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (e.key === "Home" || e.key === "End" || delta) {
        e.preventDefault();
        const next = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : (i + delta + tabs.length) % tabs.length;
        selectCard(hero, next, true);
      }
    });
  });
  document.querySelectorAll(".lp-mode-btn").forEach((btn) =>
    btn.addEventListener("click", () => {
      const next = btn.dataset.mode === "still" ? "a" : "b";
      if (variantToMode(next) === variantToMode(variant)) return;
      variant = next;
      saveVariant(local, next);
      syncModeButtons();
      renderPreview(hero);
    }),
  );
  syncModeButtons();

  if ("IntersectionObserver" in window) {
    // The article element persists across re-renders (only its children change), so observe it once.
    hero.observer = new IntersectionObserver((records) => {
      for (const r of records) hero.visible = r.isIntersecting && r.intersectionRatio >= VISIBLE_RATIO;
      syncPreviewPlayback(hero);
    }, { threshold: [0, VISIBLE_RATIO, 1] });
    hero.observer.observe($("heroCard"));
  }
  document.addEventListener("visibilitychange", () => syncPreviewPlayback(hero));
  reducedMotionQuery.addEventListener?.("change", () => renderPreview(hero));
  hero.store.subscribe(() => renderOnStateChange(hero));
  setupStateSync();

  try {
    const res = await fetch("/jotandtittle/data/cards.json");
    if (!res.ok) throw new Error(`cards.json HTTP ${res.status}`);
    const data = await res.json();
    hero.cards = data.cards.filter((c) => TYPE_META[c.cardType]);
  } catch {
    return; // the static Card 1 markup stays in place, with its notice from renderTranslationNotices
  }
  renderTranslationNotices(hero.cards);
  renderPreview(hero);
  // System fonts can still settle after first layout; measure again once they have.
  document.fonts?.ready.then(() => fitPreviewHeight(hero));
}

// How It Works needs no fetch: its cards are static, so it renders at once over the static card 1.
function setupTemplatePreview() {
  if (!$(how.articleId)) return;
  how.cards = TEMPLATE_CARDS;
  how.store.subscribe(() => renderPreview(how));
  renderPreview(how);
  document.fonts?.ready.then(() => fitPreviewHeight(how));
}

// ===================================================== MINUTES FOR GROWTH ===
// The 2% chart's bars grow in the first time it scrolls into view. Armed only with IntersectionObserver
// and without Reduce Motion; otherwise the bars are drawn at full width from the start (landing.css).
function setupMinutesChart() {
  const chart = $("lpMinutes");
  if (!chart || !("IntersectionObserver" in window) || reducedMotionQuery.matches) return;
  chart.classList.add("is-armed");
  const observer = new IntersectionObserver((records) => {
    if (!records.some((r) => r.isIntersecting)) return;
    observer.disconnect();
    requestAnimationFrame(() => chart.classList.add("is-in"));
  }, { threshold: 0.3 });
  observer.observe(chart);
}

// ============================================================ FAQ CARDS ====
// Each question card is a native <details>: without JavaScript it opens in place. Here a click (or Enter or
// Space) on its summary opens the answer in #faqDialog instead, a copy of the card's own static answer
// (cloneNode, no HTML strings). It closes like the series overview: Close, Escape, a click on the backdrop,
// or the mouse leaving the panel. Focus returns to the card.
function setupFaq() {
  const dialog = $("faqDialog");
  const panel = $("faqPanel");
  if (!dialog || typeof dialog.showModal !== "function") return;
  let opener = null;
  let entered = false;
  let leaveTimer = 0;
  let downOnBackdrop = false;
  const cancelLeave = () => {
    clearTimeout(leaveTimer);
    leaveTimer = 0;
  };
  const closeFaq = () => {
    cancelLeave();
    if (dialog.matches("[open]")) dialog.close();
  };
  dialog.addEventListener("close", () => {
    cancelLeave();
    entered = false;
    opener?.focus();
    opener = null;
  });
  $("faqDialogClose").addEventListener("click", closeFaq);
  dialog.addEventListener("pointerdown", (e) => { downOnBackdrop = e.target === dialog; });
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog && downOnBackdrop) closeFaq();
    downOnBackdrop = false;
  });
  panel.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "mouse") return;
    entered = true;
    cancelLeave();
  });
  panel.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "mouse" || !entered) return;
    cancelLeave();
    leaveTimer = setTimeout(closeFaq, SERIES_LEAVE_MS);
  });

  document.querySelectorAll("#faq .lp-faq-item").forEach((item) => {
    const summary = item.querySelector("summary");
    const answer = item.querySelector(".lp-faq-answer");
    if (!summary || !answer) return;
    summary.setAttribute("aria-haspopup", "dialog");
    summary.addEventListener("click", (e) => {
      e.preventDefault();
      opener = summary;
      entered = false;
      panel.dataset.accent = item.dataset.accent ?? "0";
      $("faqDialogTitle").textContent = item.querySelector(".lp-faq-q")?.textContent ?? "";
      $("faqDialogBody").replaceChildren(...[...answer.children].map((node) => node.cloneNode(true)));
      dialog.showModal();
    });
  });
}

// ===================================================== FEATURED SERIES =====
// One listing card per series from /series.json (overviews only: titles,
// topics, card headlines and references; scripts/lib/series.mjs). A card opens
// the native modal <dialog> with that series' topics. It closes on Close,
// Escape, a click on the backdrop, or, for a mouse, when the pointer leaves the
// panel it entered and stays out for SERIES_LEAVE_MS. Focus returns to the
// card. README "Landing page".
const SERIES_LEAVE_MS = 300;
const plural = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`;
const seriesCounts = (series) => `${plural(series.topics.length, "topic")} · ${plural(series.cardCount, "card")}`;

function setupSeries() {
  const grid = $("seriesGrid");
  const dialog = $("seriesDialog");
  const panel = $("seriesPanel");
  if (!grid || !dialog || typeof dialog.showModal !== "function") return;
  let opener = null;
  let entered = false;
  let leaveTimer = 0;
  let downOnBackdrop = false;
  const cancelLeave = () => {
    clearTimeout(leaveTimer);
    leaveTimer = 0;
  };
  const closeSeries = () => {
    cancelLeave();
    if (dialog.matches("[open]")) dialog.close();
  };

  dialog.addEventListener("close", () => {
    cancelLeave();
    entered = false;
    opener?.focus();
    opener = null;
  });
  $("seriesDialogClose").addEventListener("click", closeSeries);
  // The panel fills the dialog box, so the dialog itself is the target only on the backdrop.
  dialog.addEventListener("pointerdown", (e) => { downOnBackdrop = e.target === dialog; });
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog && downOnBackdrop) closeSeries();
    downOnBackdrop = false;
  });
  panel.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "mouse") return;
    entered = true;
    cancelLeave();
  });
  panel.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "mouse" || !entered) return;
    cancelLeave();
    leaveTimer = setTimeout(closeSeries, SERIES_LEAVE_MS);
  });

  const openSeries = (series, index, card) => {
    opener = card;
    entered = false;
    panel.dataset.accent = String(index % 3);
    $("seriesDialogTitle").textContent = series.title;
    $("seriesDialogMeta").textContent = seriesCounts(series);
    const body = $("seriesDialogBody");
    body.replaceChildren(
      el("p", {}, series.overview),
      el(
        "ol",
        { class: "lp-series-topics" },
        series.topics.map((topic, t) =>
          el(
            "li",
            {},
            el("span", { class: "lp-series-topic-num" }, `Topic ${String(t + 1).padStart(2, "0")}`),
            el("h4", { class: "lp-series-topic-title" }, topic.title),
            el("ol", { class: "lp-series-cards" }, topic.cards.map((c) => el("li", {}, el("span", {}, c.headline), el("span", { class: "lp-series-card-ref" }, c.reference)))),
          ),
        ),
      ),
    );
    body.scrollTop = 0;
    dialog.showModal();
  };

  const listingCard = (series, index) =>
    el(
      "li",
      {},
      el(
        "button",
        { type: "button", class: "lp-series-card", "aria-haspopup": "dialog", onclick: (e) => openSeries(series, index, e.currentTarget) },
        el("span", { class: "lp-series-counts" }, seriesCounts(series)),
        el("span", { class: "lp-series-name" }, series.title),
        el("span", { class: "lp-series-overview" }, series.overview),
        el("span", { class: "lp-series-open" }, "See the topics"),
      ),
    );

  fetch("/jotandtittle/data/series.json")
    .then((res) => (res.ok ? res.json() : null))
    .catch(() => null)
    .then((doc) => {
      const list = (Array.isArray(doc?.series) ? doc.series : []).filter((s) => typeof s?.title === "string" && Array.isArray(s.topics));
      if (list.length === 0) return;
      grid.replaceChildren(...list.map(listingCard));
      grid.hidden = false;
    });
}

// Arriving from another page at "/#section" (the /pricing menu links): the browser starts its smooth
// jump before the page has its full height and stops short. Once the page has loaded, land on the
// target again, unless the reader has already scrolled.
function settleHashTarget() {
  let id = "";
  try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
  if (!id) return;
  let moved = false;
  const stop = () => { moved = true; };
  for (const type of ["wheel", "touchstart", "keydown"]) window.addEventListener(type, stop, { once: true, passive: true });
  window.addEventListener("load", () => {
    if (!moved) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, { once: true });
}

// ================================================================= BOOT ====
setupGoDeeperForm($("lpForm"), { page: "landing", getMediaVariant: () => variantToMode(variant) });
setupMinutesChart();
setupSeries();
setupFaq();
// The static Card 1 is on screen before cards.json loads (and stays if it fails): its notice first.
renderTranslationNotices([{ translation: $("heroCard").dataset.translation }]);
window.addEventListener("resize", onPreviewResize);
setupTemplatePreview();
setupHeroPreview();
settleHashTarget();
