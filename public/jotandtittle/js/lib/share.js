// Card share links: /c/<cardId> (README "Card share links"). The build writes
// one copy of the feed per card at that path (scripts/lib/share-pages.mjs);
// the feed reads the id back from the path, opens on that card and offers a
// signed-out reader the arrival bar. Pure logic.

/** A card id that can name a share page: a lowercase slug of at most 64 characters. */
export const SHARE_ID = /^[a-z0-9][a-z0-9-]{0,63}$/;

/** The share link for a card on `origin` (location.origin in the feed). */
export function shareUrl(origin, cardId) {
  return `${origin}/c/${cardId}`;
}

/** The card id of a /c/<id> or /c/<id>/ path when it is a share id, else null. */
export function cardIdFromPath(pathname) {
  const match = /^\/c\/([^/]+)\/?$/.exec(pathname ?? "");
  return match && SHARE_ID.test(match[1]) ? match[1] : null;
}

const ARRIVAL = Object.freeze({
  text: "Shared with you: short Scripture cards for the scroll you already do.",
  keepLabel: "Keep scrolling",
  startLabel: "Start free",
  startHref: "/onboarding",
});

/** The arrival bar for a reader who opened a shared card and is neither signed in nor unlocked, else null. */
export function arrivalOffer({ sharedCardId, signedIn, unlocked }) {
  if (!sharedCardId || signedIn || unlocked) return null;
  return { ...ARRIVAL };
}

/**
 * The id of the card after `cardId` in `order`, or "go-deeper" after the last
 * card; null when `cardId` is not in `cards`. Locked teasers count as cards;
 * feedback cards are never in `cards`.
 */
export function nextCardTarget(cards, cardId) {
  const sorted = [...cards].sort((a, b) => a.order - b.order);
  const i = sorted.findIndex((card) => card.id === cardId);
  if (i < 0) return null;
  return i + 1 < sorted.length ? sorted[i + 1].id : "go-deeper";
}
