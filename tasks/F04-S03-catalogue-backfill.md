---
type: prd
feature: F04
story: F04-S03
status: draft
created: 2026-08-12
priority: high
---

# F04-S03: Backfill the catalogue and stage the release pages

**Feature:** F04 — Listen pages
**Priority:** Must-Have

## Summary

One song has a listen page. Everything else on DSPs has a blog post and no destination,
and three releases land between 28 August and 14 November. This story fills the collection:
backfill what is already streaming, and stage a page for each upcoming release so a link
exists to share on the day.

## Acceptance Criteria

- [ ] Every song currently on DSPs has a `src/content/listen/*.md` entry with its real
      Apple, Spotify, Amazon, and YouTube Music URLs
- [ ] A page exists for **Good in the Middle** before 28 August
- [ ] A page exists for **White Flag on the Dashboard** before 9 October
- [ ] A page exists for each album track before 14 November
- [ ] Pre-release pages render without streaming links and without an empty link block —
      cover art, description, devotional, and the release date are enough
- [ ] Streaming URLs are added on release day and the page reads correctly with no other
      change
- [ ] No page carries a countdown, a day counter, or "pre-save" urgency copy
- [ ] Every song's blog post links to its listen page, and every listen page with a
      `blogPost` links back
- [ ] The YouTube description for each song points at its listen page

## Tasks

- [ ] Enumerate the DSP catalogue from DistroKid and pull the four URLs for each release
- [ ] Write a `listen` entry per song: title, description, cover, devotional, lyrics
- [ ] Confirm each cover image exists under `public/images/music/` and is optimised —
      `prd-marketing-prep.md` §2.1 found PNG data carrying `.jpg` extensions in this
      directory before
- [ ] Stage pre-release pages for Good in the Middle, White Flag, and the album tracks
- [ ] Add "add streaming URLs to `src/content/listen/<slug>.md`" to the release-day
      checklist for each of the three dates
- [ ] Cross-link blog posts and listen pages both directions
- [ ] Update YouTube descriptions to point at the listen pages

## Technical Notes

The devotional is the part that does not scale by copy-paste and is the reason these pages
are worth more than a smart link. Budget real writing time per song rather than treating
this as data entry. A song without a devotional still renders — ship the page and add it
later rather than holding the page.

Pre-release is the one state the current page shape has never handled. A page with
`releaseDate` set and an empty `links` object should read as complete, not broken: the
`ListenLinks` component returns nothing, and the route can surface the date plainly if
useful. Verify this renders well before staging three of them.

Album-track pages and the album page itself are different things. Five track pages plus one
album page is the likely shape, but that is a call to make when the album art and tracklist
are final, not now.

## Blockers

- F04-S01 must land first
- Streaming URLs for unreleased songs do not exist until the release goes live
