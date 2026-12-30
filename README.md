# Voice of Repentance

A personal ministry blog built with [Astro](https://astro.build/) and [Tailwind CSS](https://tailwindcss.com/), deployed to [Cloudflare Pages](https://pages.cloudflare.com/).

## Commands

```bash
npm run dev       # Start dev server at localhost:12110
npm run build     # Production build to dist/
npm run preview   # Preview production build locally
```

## Project Structure

```
src/
├── components/              # Reusable UI pieces
│   ├── Header.astro            # Nav bar + mobile menu
│   ├── Footer.astro            # Copyright footer
│   ├── TrailHero.astro         # Homepage hero and main menu: the painted trail
│   ├── SiteSearch.astro        # Homepage search box
│   ├── PostCard.astro          # Blog post card (used in grids)
│   └── SectionHeading.astro    # Section title with optional "View all" link
│
├── content/                 # Markdown content (this is where you write)
│   ├── blog/                   # Blog posts — one .md file per post
│   │   └── what-is-repentance.md
│   └── story/                  # My Story chapters — one .md file per chapter
│       └── chapter-1-beginnings.md (draft)
│
├── layouts/                 # Page wrappers
│   ├── BaseLayout.astro        # Base HTML shell (head, header, footer) — wraps every page
│   └── PostLayout.astro        # Blog post layout (title, date, tags, prose styling)
│
├── pages/                   # Routes — each file becomes a URL
│   ├── index.astro             # Homepage (/)
│   ├── about.astro             # About page (/about)
│   ├── read.astro              # Every free reading (/read)
│   ├── music.astro             # Every song (/music)
│   ├── provisions.astro        # Paid resources (/provisions)
│   ├── search-catalog.json.ts  # What the search can find, built from the content
│   ├── blog/
│   │   ├── [...slug].astro     # Individual posts (/blog/what-is-repentance)
│   │   └── tags/
│   │       └── [tag].astro     # Tag filter pages (/blog/tags/repentance)
│   └── story/
│       ├── index.astro         # My Story listing (/story)
│       └── [...slug].astro     # Individual chapters (/story/chapter-1-beginnings)
│
├── styles/
│   └── global.css              # Tailwind directives + base styles
│
├── data/
│   └── search-pages.yaml       # Search entries for pages that are not posts
│
└── content.config.ts        # Defines the blog & story schemas (front matter fields)

functions/
└── api/search.ts            # Site search, the only server code (Cloudflare Pages Function)

scripts/
└── search-check.mjs         # Scores the search against real-language questions

public/
└── images/                  # Static images served as-is at /images/filename

astro.config.mjs             # Astro settings (site URL, integrations)
tailwind.config.mjs          # Colors, fonts, typography config
```

## Site Search

The box on the homepage lets a visitor say what they are looking for in their own words, across everything or only readings or songs.

1. Each post describes itself in a `search:` section of its front matter. Pages that are not posts are listed in `src/data/search-pages.yaml`.
2. Every build assembles those into `/search-catalog.json`.
3. `functions/api/search.ts`, a Cloudflare Pages Function, sends the search and the catalog to a model on OpenRouter. The model returns ids only; every title and link on the page comes from the catalog.
4. If the model is unavailable, plain word matching in `src/lib/searchMatch.ts` answers.

Searches that suggest suicide or self-harm get the 988 message from a fixed rule, before any model. This site does not log or store search text.

| Setting | Where |
| --- | --- |
| `OPENROUTER_API_KEY` | Secret on the Cloudflare Pages project `vor-blog`. Redeploy after changing it |
| `SEARCH_MODEL` | Optional variable on the same project. Any OpenRouter model id |
| Default and backup model | Top of `functions/api/search.ts` |
| Sample searches under the box | `SAMPLES` in `src/components/SiteSearch.astro` |

```bash
node scripts/search-check.mjs         # score the live site on real-language searches
```

`npm run dev` does not run the function, so search there uses word matching. Decisions and the model comparison are in `tasks/F05-site-search.md`.

## Writing Content

**Everything you add needs a search entry.** The full steps are in [`docs/content-addition-guide.md`](docs/content-addition-guide.md).

### New Blog Post

Create a `.md` file in `src/content/blog/`:

```markdown
---
title: "Your Title"
date: 2026-02-05
description: "Short summary of the post"
tags: ["tag1", "tag2"]
coverImage: "/images/optional-cover.jpg"
draft: false
search:
  about: "One or two plain sentences on what it covers."
  for: ["what a person would type", "another way they would say it"]
  verses: ["Romans 7:19"]
---

Your content here...
```

### New My Story Chapter

Create a `.md` file in `src/content/story/`:

```markdown
---
title: "Chapter Title"
date: 2026-02-05
description: "Short summary of the chapter"
chapter: 2
coverImage: "/images/optional-cover.jpg"
draft: false
---

Your content here...
```

### Images

Place images in `public/images/`. They are served at `/images/filename.jpg` and can be referenced in Markdown or front matter (`coverImage`).
