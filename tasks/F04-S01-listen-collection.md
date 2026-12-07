---
type: prd
feature: F04
story: F04-S01
status: draft
created: 2026-08-12
priority: high
---

# F04-S01: Convert `/listen` to a content collection

**Feature:** F04 — Listen pages
**Priority:** Must-Have

## Summary

`src/pages/listen/town-called-nowhere.astro` is one hand-built file holding layout, four
inline SVG icons, the streaming URLs, the devotional, the video ID, and the full lyrics.
Adding Good in the Middle on 28 August means copying all of it. Adding the album means
doing that four more times, with four opportunities for the icon markup and the layout to
drift apart.

This converts the page into a `listen` content collection plus a dynamic route, so the
per-song input is a markdown file and the layout exists once. Behaviour and design are
unchanged — this is a refactor, not a redesign, with one exception noted below.

## Acceptance Criteria

- [ ] A `listen` collection is defined in `src/content.config.ts` following the existing
      `blog` / `story` / `paths` pattern, loading from `src/content/listen`
- [ ] `src/pages/listen/[slug].astro` renders any song in the collection
- [ ] `town-called-nowhere` is migrated to a markdown file and the old `.astro` file is
      deleted
- [ ] `/listen/town-called-nowhere` renders byte-for-byte equivalent output to the current
      live page, except for the link ordering change below
- [ ] **Streaming links render Apple Music first**, then Spotify, then Amazon Music, then
      YouTube Music — Apple is the stronger platform for this catalogue
- [ ] A song with only some streaming links set renders only those buttons, with no gaps
      or empty markup
- [ ] A song with no `youtubeId` omits the video section and the "or watch below" jump link
      entirely, rather than rendering an empty embed
- [ ] A song with no devotional omits that section
- [ ] The lyrics section renders from the markdown body with the existing section-label
      styling (Verse 1, Chorus, Bridge) preserved
- [ ] `ogType="music.song"` and `ogImage` still set per song
- [ ] A missing required field fails the build, consistent with how `paths.turns` behaves
- [ ] `npm run build` passes and the existing URL is unchanged

## Tasks

- [ ] Add the `listen` collection schema to `src/content.config.ts`
- [ ] Create `src/components/ListenLinks.astro` holding the four platform SVGs, brand
      colours, and button markup; it takes the links object and renders in Apple-first
      order, skipping absent platforms
- [ ] Create `src/pages/listen/[slug].astro` from the existing page, replacing the
      hardcoded values with collection data and the links block with the component
- [ ] Create `src/content/listen/town-called-nowhere.md` with the current values
- [ ] Delete `src/pages/listen/town-called-nowhere.astro`
- [ ] Diff the rendered output against the live page before merging
- [ ] Link each song's entry in `musicCollections.ts` through to its listen page if a
      matching slug exists

## Technical Notes

Proposed schema, matching the shape already in `content.config.ts`:

```ts
const listen = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/listen' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    coverImage: z.string(),
    releaseDate: z.coerce.date().optional(),
    /** Rendered above the title. Defaults to "New Music". */
    eyebrow: z.string().default('New Music'),
    /** YouTube video id for the embed. Omit before the video is up. */
    youtubeId: z.string().optional(),
    /** Apple first — it is the stronger platform for this catalogue. */
    links: z.object({
      apple: z.string().optional(),
      spotify: z.string().optional(),
      amazon: z.string().optional(),
      ytMusic: z.string().optional(),
    }).default({}),
    devotional: z.object({
      quote: z.string(),
      reference: z.string(),
      body: z.string(),
    }).optional(),
    /** Corresponding post in src/content/blog, if one exists. */
    blogPost: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});
```

The markdown body holds the lyrics. Keep the existing structure — an `h3`-level or
bolded section label followed by the lines — and style it in the route rather than
requiring per-song HTML. The current page uses `<br/>`-separated lines inside a
`div.space-y-8`; markdown line breaks with `prose` styling should reproduce this, but
verify against the live page rather than assuming.

Platform brand colours currently in the file, to carry into the component:

| Platform | Base | Hover |
|---|---|---|
| Spotify | `bg-[#1DB954]` | `hover:bg-[#1ed760]` |
| Apple Music | `bg-[#FA243C]` | `hover:bg-[#ff3b50]` |
| Amazon Music | `bg-[#25D1DA]` | `hover:bg-[#3de0e8]` |
| YouTube Music | `bg-[#FF0000]` | `hover:bg-[#ff2020]` |

The four `<svg>` blocks lift verbatim out of the existing file — do not redraw them.

`releaseDate` is captured now because it is free at authoring time and expensive to
backfill. Nothing consumes it in this story. It exists so a future story can render "out
28 August" on a page whose streaming links do not exist yet, without a schema change.

## Blockers

None. This is self-contained in this repo.
