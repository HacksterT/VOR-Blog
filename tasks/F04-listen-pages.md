---
type: prd
feature: F04
status: draft
created: 2026-08-12
priority: high
---

# F04: Listen pages as a collection

> **Note, 2026-12-29.** Beehiiv was dropped. Email runs on Resend from the `crm` repo: one free
> Sunday letter, Go Deeper (`crm/docs/tech-guide.md` 4c). Where this file says Beehiiv, that wins.

## Overview

**Feature:** Song hub pages for Voice of Repentance
**Problem:** `/listen/town-called-nowhere` is a good page and a bad pattern. It is a single
hand-built `.astro` file with the streaming links, SVG icons, devotional, and lyrics all
hardcoded. Four more songs ship between now and 14 November, and each one currently means
duplicating ~250 lines.
**Goal:** One song equals one content file. The listen page becomes the canonical
destination for every link shared anywhere — Messenger, Facebook, YouTube descriptions —
and the highest-intent visitor on the site is offered the walk instead of being handed to
YouTube.

## Context

Every off-site link currently points at a platform. HyperFollow optimises Spotify
specifically — auto-follow, auto-save, day-one save velocity into Release Radar — and
Apple Music is where the listens actually are, so that trade is not worth making. A page
on this site is platform-neutral, owned, measurable once analytics land, and it is the
only version that can carry the devotional and the lyrics.

The existing page proves the format works. `town-called-nowhere.astro` has cover art, four
streaming links, the Matthew 7:13–14 devotional, an embedded YouTube video, full lyrics,
and a share CTA. Nothing about the design needs rethinking. It needs to become a template.

Release calendar this feature has to serve:

| Date | Release |
|------|---------|
| 28 Aug 2026 | Good in the Middle (single) |
| 9 Oct 2026 | White Flag on the Dashboard (single) |
| 14 Nov 2026 | Like Father, Like Son (album) |

The album is five tracks — White Flag / Town Called Nowhere / Good in the Middle / Still
Your Son / Like Father, Like Son — so the collection needs to hold at least eight song
pages by year end, counting the back catalogue worth backfilling.

## Stories

| ID | Title | Priority | Status |
|----|-------|----------|--------|
| F04-S01 | Convert `/listen` to a content collection | Must-Have | Backlog |
| F04-S02 | Offer the walk from the listen page | Should-Have | Backlog |
| F04-S03 | Backfill the catalogue and stage the release pages | Must-Have | Backlog |

S01 blocks the other two. It should land before 28 August so Good in the Middle is the
first song added the new way rather than the second page copied the old way.

## Decisions Required

**Decision 1 — what `path` value a listen-page signup carries.** `WALK_OPTIONS` in
`src/lib/paths.ts` allows `rules-cage`, `same-thing-again`, `not-sure-it-took`,
`look-away`, `riding-along`. Someone arriving from a song has not chosen a struggle.

- **Recommended: `riding-along`.** It already exists, it already means "following without
  picking a path," and it needs no schema change on the beehiiv side.
- Alternative: add a `music` value. Cleaner attribution, but it means a new value in
  `WALK_OPTIONS`, a matching value on the beehiiv custom field, and a decision about what
  those subscribers receive.

Source attribution is better handled by the `source` field the forms-worker already
carries. Recommend `path=riding-along`, `source=listen`.

**Decision 2 — whether S02 waits on the forms-worker.** Per F01-S03 the beehiiv call in
the Worker is gated on `source === 'walk'`. A listen-page signup with `source=listen`
will write to D1 and fire Telegram but never reach beehiiv until the Worker is changed,
and that repo is not on this machine. Either widen the gate first, or ship S02 with
`source=walk` and accept the weaker attribution.

## Non-Goals

- **No countdown, no urgency mechanics, no exit-intent, no pre-save pressure.** The
  constraint in `docs/redesign-paths.md` §5.7 applies to these pages exactly as it applies
  everywhere else. A listen page is a directory plus a devotional, not a release campaign.
- No donation ask, tip jar, or paid tier. Unchanged, §5.7.
- No smart-link service (Linkfire, Feature.fm, ToneDen). The point is to stop renting.
- No replacement of HyperFollow for the Spotify pre-save mechanic itself. It can remain
  one outbound link among several during a pre-release window; it stops being the
  destination.
- No analytics work here. That is `prd-marketing-prep.md` §1.1 and still blocked on the
  platform decision. Noted only because none of this is measurable until it lands.
- No change to `/music` or `musicCollections.ts` beyond linking through to the new pages.
