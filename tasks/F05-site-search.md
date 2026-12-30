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
- **OpenRouter, Gemma 4 26B by default.** `SEARCH_MODEL` on the Pages project switches models
  without a code change. Only hosts with zero data retention are used.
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
- [ ] Key added to Cloudflare and `node scripts/search-check.mjs` scores 27 of 31 or better

## Later, not built

- **Shortlist at about 150 entries.** Match by meaning (embeddings) to the closest 25 and send only
  those. The build warns when it is time. Do not shortlist by keyword: it drops the right piece
  whenever the words differ, which is the case the model is there for.
- **Counts of picks and of searches with no match,** without the words. Needs a small store.
- **Content gaps already visible:** marriage, grief, forgiving someone, parenting beyond rules.
