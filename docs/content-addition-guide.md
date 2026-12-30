# Content Addition Guide

How to add each kind of content to Voice of Repentance without breaking the
build or quietly breaking a promise to a reader.

**Created:** 2026-08-03
**Companion to:** `tasks/strategy-ministry-2026.md` (why), `docs/redesign-paths.md` (structure)

---

## The two rules everything else serves

**1. The build is the only gate.** There are no tests and no linter. `npm run build`
is what stands between a mistake and production, so it is deliberately strict.
When it throws, it is telling you something is actually wrong. Fix the content,
never the check.

**2. Do not promise what the site cannot deliver.** These rules
exist because a previous version of this site told a reader something untrue: a
path that listed an unpublished post, a rhythm that promised a song every Sunday
with one song for four Sundays, a survey described as private that posted answers
to a server. The guards are cheap. Broken trust is not.

---

## Adding a song

**1. Publish on YouTube first.** The site links to the video, so it has to exist.

**2. Create `src/content/blog/<slug>.md`.**

```markdown
---
title: "Song Name | One segment of genre and theme"
date: 2026-08-05
description: "One or two sentences. Shown on cards and in the latest-release banner."
tags: ["music", "worship", "grace"]
coverImage: "/images/music/<slug>.jpg"
draft: false
search:
  about: "One or two plain sentences on what it covers."
  for: ["what a person would type", "another way they would say it"]
  verses: ["Romans 7:19"]
---

A paragraph in your own words.

<div style="max-width: 720px; margin: 2rem auto;">
  <div style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: 12px;">
    <iframe
      src="https://www.youtube.com/embed/VIDEO_ID"
      title="Song Name"
      style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowfullscreen
    ></iframe>
  </div>
</div>

More paragraphs if you have them.
```

The `music` tag is what makes it a song. It is how every page tells songs from
essays, so without it the song lands in the wrong places.

Titles keep their keyword segments but stop at two, and drop any trailing
"Voice of Repentance". See `tasks/strategy-ministry-2026.md` §5b.

**3. Add the cover.**

```bash
curl -sL "https://i.ytimg.com/vi/VIDEO_ID/maxresdefault.jpg" \
  -o public/images/music/<slug>.jpg
```

Fall back to `sddefault` or `hqdefault` if maxres 404s. Keep it under about
250KB. If a source image is large, re-encode rather than shipping it:

```bash
node -e 'const s=require("sharp"),f=process.argv[1];
s(f).resize({width:1400,withoutEnlargement:true})
 .jpeg({quality:82,mozjpeg:true}).toBuffer()
 .then(b=>require("fs").writeFileSync(f,b))' public/images/music/<slug>.jpg
```

**4. Add it to a collection** in `src/data/musicCollections.ts`, matching the
YouTube playlist it belongs to. A song in no collection still appears under
"All songs" but is unreachable by browsing.

**5. Fill in the `search:` section** (see [Making it findable](#making-it-findable)).

**6. Build.**

Nothing else is needed. The latest-release banner on `/music` is computed from
the newest music post, and collection counts are computed from what is actually
published. Neither is hand-edited.

### Songs with a landing page

`/listen/*` pages are hand-authored, not generated. If you build one, add the
mapping to `LISTEN_PAGES` in `src/data/musicCollections.ts` so the banner and
cards point at the landing page instead of the blog post.

---

## Adding an essay

**1. Create `src/content/blog/<slug>.md`.** The slug is the URL and the
id other files use, so choose it once and do not rename it.

```markdown
---
title: "The Title"
date: 2026-08-05
description: "Shown on cards, in search results, and on /read."
subtitle: "Optional. A second line under the title on the post page."
tags: ["repentance", "grace"]
coverImage: "/images/blog/<slug>.png"
draft: false
search:
  about: "One or two plain sentences on what it covers."
  for: ["what a person would type", "another way they would say it"]
  verses: ["Romans 7:19"]
---
```

**2. Do not tag it `music`.** That tag is reserved and will route the essay to
`/music` and off `/read`.

**3. Fill in the `search:` section** (see [Making it findable](#making-it-findable)).

**4. That is all.** It appears at the top of `/read` and, unless `src/data/featured.ts`
names something else, on the homepage. The Sunday letter picks it up too: a new essay
goes first for two weeks (`crm` repo, `newsletter/order.yaml` pairs songs with readings).

**One-minute reads.** Tag a post `short` and it joins the row at the top of `/read` instead
of the main list. The `description` is the sentence a reader would say about themselves; it
is what the card shows. Keep the shape: the struggle, one verse, one thing to do today, a link. `seriesPart`
sets the order when several share a date.

For a series, give each part the same `series` and a `seriesPart` number.

---

## Making it findable

Anything new on the site has to be put where the homepage search can see it:

| New material | What to do |
| --- | --- |
| Reading, one-minute read, or song | Add a `search:` section to its front matter |
| Jot & Tittle series, book, letter, or any page that is not a post | Add an entry to `src/data/search-pages.yaml` |
| Second version of a song already listed | `search:` with `hide: true` |
| My Story chapter | Nothing yet. Chapters are not in search |

The catalog the search reads, `/search-catalog.json`, is rebuilt from these on every deploy.
Never edit it. Drafts stay out until they are published.

The section:

```yaml
search:
  about: "Why willpower loses to craving, and what to do after a relapse."
  for: ["I did it again", "can't stop drinking", "sick of myself"]
  verses: ["Romans 7:19"]
```

- `about`: one or two plain sentences. Visitors see this on the result.
- `for`: what a person who needs it would actually type, in their words and not ours. This
  matters most. Five to ten. "I feel like a fraud at church" finds people; "assurance of
  salvation" does not.
- `verses`: optional.
- `hide: true` leaves a post out, for example a second version of the same song.

Leave it out and the post is still found by its title and description; the build lists it under
`[search]`. Pages that are not posts go in `src/data/search-pages.yaml`. After several changes,
run `node scripts/search-check.mjs` against the live site. Add a line to its `CASES` list for
anything important you want to stay findable. It runs more searches than one visitor is allowed
in ten minutes, so a few at the end may be answered by word matching.

For an entry in `src/data/search-pages.yaml`, copy one that is there. Set `paid: true` on
anything sold, so it is offered only when it clearly fits, and say so in `label`.

---

## What the build will tell you

These are deliberate. Do not work around them.

**`src/data/featured.ts` names something that is not published.** Fix the file name or
unset `draft` on the post.

**A schema violation** names the file and field directly. Usually a missing
`description` or a `date` that is not a date.

---

## Things that are computed, so leave them alone

| Thing | Where it comes from |
| --- | --- |
| Latest release banner on `/music` | newest post tagged `music` |
| Reading time | word count of the real post body, 200wpm |
| Collection counts on `/music` | published posts, not the generated list |
| "Next" on a post | the next item in `/read` or `/music` order |
| Sitemap and RSS | every non-draft post |

If one of these is wrong, the content is wrong. Do not hand-correct the display.

---

## Before you push

```bash
npm run build     # must pass
npm run dev       # look at what you changed
```

Worth a look after content changes:

- `/read`, if you added a reading. It should be first.
- `/music`, if you added a song. It should be the latest release, and its
  collection chip count should have gone up by one.

Cloudflare Pages deploys `main` automatically. Production takes a minute or two,
and briefly serves the old build on some edge nodes while it propagates, so a
check that fails immediately after a push is usually propagation rather than a
broken deploy. Verify by content, not by status code: the site has a real 404
page now, but a stale edge node will happily return the previous version with a
`200`.

---

## Things that are settled

Recorded so they are not relitigated:

- **One list of readings.** `/read` shows them all. No paths and no week numbers.
- **Readings are free; paid things live on `/provisions`.** Say plainly what each one costs.
- **Every content photograph goes through `.plate`.** The homepage hero is the
  only full-bleed image on the site.
- **Say what is true about the survey.** `/am-i-saved` posts name, email, and
  the written reflections when a visitor asks for the assessment by email.
  Copy must not imply otherwise.
