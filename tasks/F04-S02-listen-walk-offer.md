---
type: prd
feature: F04
story: F04-S02
status: draft
created: 2026-08-12
priority: medium
---

# F04-S02: Offer the walk from the listen page

> **Note, 2026-12-29.** Beehiiv was dropped. Email runs on Resend from the `crm` repo: one free
> Sunday letter, Go Deeper (`crm/docs/tech-guide.md` 4c). Where this file says Beehiiv, that wins.

**Feature:** F04 — Listen pages
**Priority:** Should-Have

## Summary

Someone who has scrolled a listen page has read the devotional, watched the video, and
read the lyrics to the end. That is the highest-intent visitor the site gets from a music
link. The current CTA offers them "More Music" and "Subscribe on YouTube" — both of which
hand them to a platform and end the relationship there.

This adds a quiet offer of the weekly walk in that CTA block, so a song can lead somewhere
other than another song.

## Acceptance Criteria

- [ ] The bottom CTA block on `/listen/[slug]` includes an inline email capture
- [ ] Submitting creates a row via the existing forms-worker path used by `/walk`
      (`src/lib/formSubmit.ts`), carrying `source` and the agreed `path` value
- [ ] Turnstile is applied consistently with the other forms on the site
- [ ] The success state is inline — no redirect away from the song
- [ ] A failed submission shows an inline error and does not lose what was typed
- [ ] "More Music" is retained; "Subscribe on YouTube" may move below or become a
      tertiary link
- [ ] **No countdown, no urgency copy, no exit-intent, no popup.** §5.7 holds here
- [ ] Copy states plainly what arrives and how often, matching what F01-S02 settles on for
      the rest of the site — the two must not describe different products
- [ ] The block is visually quieter than the streaming buttons; the song remains the point
      of the page

## Tasks

- [ ] Settle Decision 1 in `F04-listen-pages.md` — the `path` value for music entrants
- [ ] Settle Decision 2 — whether the forms-worker gate widens first, or S02 ships with
      `source=walk`
- [ ] Build the capture block as a component so it can be reused on future song pages
- [ ] Wire it through `src/lib/formSubmit.ts` rather than a new submission path
- [ ] Verify a real submission lands in D1 and fires Telegram, then remove the test row
- [ ] If the Worker gate was widened, verify the subscriber reaches beehiiv with the
      expected `path`

## Technical Notes

Do not build a parallel music list. One list, segmented by the fields that already exist.
A second audience with its own sending cadence is a second obligation, and F01 has not
sent a first issue yet.

Copy should read as an offer, not a capture. Something in the register of: *these songs
come out of a weekly walk — if you want it, I'll send it to you.* Avoid "subscribe,"
"join," "don't miss," and anything with a number of days in it.

Per F01-S03, the beehiiv call in the forms-worker is gated on `source === 'walk'`. If
Decision 2 lands on widening the gate, that change is in `site-infra/forms-worker`, a
separate repo, and should be treated as a dependency rather than folded into this story.

## Blockers

- Decisions 1 and 2 in `F04-listen-pages.md`
- If the gate widens: `site-infra/forms-worker` is a separate repo and is not on this
  machine (same blocker as F01-S03)
- F04-S01 must land first — this block belongs in the shared route, not in a one-off file
