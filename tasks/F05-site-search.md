---
type: prd
feature: F05
status: built
created: 2026-12-29
priority: high
---

# F05: Site search

## Problem

Visitors arrive with a struggle, not a title. Descriptions are written to draw readers in and
tags barely separate one song from another, so neither helps someone who types "I keep messing up".

## Decisions

- **Each post describes itself.** A `search:` section in its front matter is the only source.
  The master catalog, `/search-catalog.json`, is assembled on every build and never edited.
- **Pages that are not posts** (Am I Saved?, the book, the app series) live in
  `src/data/search-pages.yaml`.
- **The model picks, it never writes.** It returns ids; titles, text and links come from the catalog.
- **OpenRouter, DeepSeek V4.1 Flash (1214) by default,** Qwen4 35B if it is unavailable. Chosen
  2026-12-29 by running 52 searches three times on each: DeepSeek 156 of 156, Haiku 5.5 153,
  Qwen4 152, GPT-6 Luna 148, Gemma 4 26B 146 (it sent grieving families to the crisis message and
  missed a real one). DeepSeek cost about $2.60 per 10,000 searches, typically a third of a second.
  `SEARCH_MODEL` on the Pages project switches models
  without a code change. Only hosts with zero data retention are used.
- **Three results, readings preferred.** Always three when the search is about anything the site
  speaks to, none when it is unrelated. A song, the app or the book leads only when it is plainly
  the most direct match. Fillers stay on grace, weariness and comfort, never an unrelated topic.
- **Everything / Readings / Songs picker.** Filters the catalog before the model sees it. The app, the
  book and Am I Saved? appear only under Everything.
- **It lives in this repo,** as a Pages Function (`functions/api/search.ts`). The crm repo is not involved.
- **Word matching is the fallback** when the model is slow, down, over the limit or has no key.
- **The crisis message is a fixed rule** that runs before any model. The model can also raise it.
- **One line under the box** says software does the matching and nothing is saved. Search text is
  never logged or stored by this site.

## Done when

- [x] Box on the homepage under the hero, above the two featured cards
- [x] All published posts carry a search section
- [x] A post without one still works, from its description, and the build names it
- [x] Works with no key, by word matching
- [x] Key added to Cloudflare and `node scripts/search-check.mjs` scores 90% or better

## Later, not built

- **Shortlist at about 150 entries.** Match by meaning (embeddings) to the closest 25 and send only
  those. The build warns when it is time. Do not shortlist by keyword: it drops the right piece
  whenever the words differ, which is the case the model is there for.
- **Counts of picks and of searches with no match,** without the words. Needs a small store.
- **Content gaps already visible:** marriage, grief, forgiving someone, parenting beyond rules.
