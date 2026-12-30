# Voice of Repentance — Ministry Strategy, Aug 2026 to Jan 2027

> **Note, 2026-12-29.** Beehiiv was dropped. Email runs on Resend from the `crm` repo: one free
> Sunday letter, Go Deeper (`crm/docs/tech-guide.md` 4c). Where this file says Beehiiv, that wins.

**Created:** 2026-08-03
**Revised:** 2026-08-03 (decisions resolved; restructured around community; Phase 0 progress recorded)
**Status:** Draft for approval
**Owner:** Troy Sybert (sole operator)
**Complements:** `roadmap-site-improvements.md` (tactical site backlog), `docs/redesign-paths.md` (site structure), `docs/content-addition-guide.md` (how to actually add content)
**Feeds:** individual PRDs in `tasks/`, created per workstream when work begins

---

## 1. North star

**Coalescing this into a community.**

Not readership, not subscribers, not views. Those are instruments. The thing being built is a group of people who are walking the same road and know each other are on it.

That decision resolves a tension the earlier draft left open. This will become a platform, and that is acceptable. What is not acceptable is a platform whose concept is money-forward. The line is not *platform versus not*; it is *whether the first thing a person meets is an ask*. *(Updated 2026-12-29: most of the content stays free and there is always a free path; some resources are sold at a nominal cost to help fund the ministry. The first thing a person meets is still not an ask.)*

### The ladder

Every asset in this ministry maps onto one rung. Where an asset has no rung, it is decoration.

| Rung | What it is | Length | Cost | Asset |
| --- | --- | --- | --- | --- |
| **Discover** | someone finds a song or a teaching | minutes | free | YouTube |
| **Walk** | a path, alone, at their own pace | 4 weeks | free | site + newsletter |
| **Gather** | a small group working through the book | 6 weeks | book only | curriculum + book |
| **Belong** | ongoing, with people they now know | indefinite | free | the community layer |

The strategy is to build one rung at a time in that order, because each one is the on-ramp to the next. A person cannot be in a group they never found.

---

## 1a. Every task and milestone

Everything in this plan on one page, in date order. Phases and their reasoning are in §4; this is the working list.

**Status key:** ✅ done · ⬜ open · 🔒 hard gate · ♾️ ongoing

### Phase 0 — Reconcile and instrument

| Due | Status | Task | What it means |
| --- | --- | --- | --- |
| Aug 9 | ✅ Aug 3 | Import the 26 missing songs | Every YouTube song has a post; `/music` shows the real catalog, not 3 of 29 |
| Aug 9 | ✅ Aug 3 | Fix the Sunday Sit model | One song per week instead of one per path; all 15 weeks assigned; build guards added |
| — | ✅ Aug 3 | Make `/music` navigable | Browse by the eight channel collections; latest-release banner computed. Not originally planned |
| Aug 13 | ⬜ | Wire Beehiiv worker-side | `/walk` signups land in Beehiiv with the `path` field. No API key ships to the browser |
| Aug 13 | ⬜ | Install analytics | Events for walk-signup, path-start, turn-read, resource-download. Without this every later decision is guesswork |
| Aug 16 | 🔒 | Bank one complete path | Four unpublished turns ready to send. **Do not launch the newsletter without this** |

### Phase 1 — The rhythm (*Walk* rung)

| Due | Status | Task | What it means |
| --- | --- | --- | --- |
| Aug 19 | ⬜ | First Wednesday turn sent | The list receives turn 1 of the path they chose. The forcing function starts here |
| Aug 23 | ⬜ | First Sunday sit sent | A song and one question, pointing at YouTube |
| Sep 6 | ⬜ | Solve the week-five problem | Path completion routes into the standing track automatically, so finishing is not a cliff |
| Sep 20 | ⬜ | Recruit two group leaders | Two real people committed to piloting the curriculum, recruited before it exists |
| Sep 27 | ⬜ | Six weeks of cadence held | 6 songs, 6 teachings, 12+ essays, zero missed sends |

### Phase 2 — The room (*Gather* rung)

| Due | Status | Task | What it means |
| --- | --- | --- | --- |
| Oct 4 | ⬜ | Approve the session structure | One template: scripture, discussion questions, an activity, a going-deeper section, a song |
| Nov 1 | ⬜ | Draft all six sessions | From the book's six movements. Facilitator notes, printable and web versions |
| Nov 8 | ⬜ | `/groups` page live | What a group is, how to start one, what you need, request the guide |
| Nov 8 | ⬜ | Email gate live | The guide requires an address; lands in Beehiiv tagged `group-leader` |
| Nov 15 | ⬜ | Two groups running | Both pilots underway, feedback captured |

### Phase 3 — The channel (*Discover* rung)

| Due | Status | Task | What it means |
| --- | --- | --- | --- |
| Oct 5 | ♾️ | Weekly teaching cadence begins | At least one non-music video per week, titled per §5b |
| Oct 18 | ⬜ | Playlists mirror paths | One playlist per path, named as on the site, ordered to the weeks |
| Nov 1 | ⬜ | Use premieres as gatherings | New songs premiere at a set time rather than publishing silently |
| Nov 15 | ⬜ | Community tab in regular use | A weekly post tied to the Sunday question |
| Dec 20 | ⬜ | All 10 turns on video | Each description links its turn |

### Phase 4 — Belonging

| Due | Status | Task | What it means |
| --- | --- | --- | --- |
| Jan 2027 | ⬜ | Read the numbers | Against the §5 metrics. Decide what compounds and what to kill |
| Jan 2027 | ⬜ | Decide on an owned community space | Discord or Circle, or neither. **Not before this gate.** An empty forum is worse than none |

### Ongoing from Aug 17

| Cadence | Status | Task | What it means |
| --- | --- | --- | --- |
| 2 to 4 / week | ♾️ | Essays | Published when a cycle completes, not dripped to fill a Wednesday |
| 1+ / week | ♾️ | Songs | Sunday sits, and the YouTube catalog |
| 1+ / week | ♾️ | YouTube teachings | The *Discover* rung |

### Carried, unscheduled

Real work with no date, tracked so it is not lost.

| Status | Task | What it means |
| --- | --- | --- |
| ⬜ | Publish the three `/ai-ministry` essays, or drop them | **Decided 2026-12-30:** the page is the speaking and consulting offer, linked from `/provisions` and the homepage. The three posts are still `draft: true` and hidden. When published they get their own section for church leaders on `/read` |
| ⬜ | Pass a `description` prop from `blog/tags/[tag].astro` | Five-minute crawl-gap fix. `prd-marketing-prep.md` §2.3 |
| ⬜ | Decide whether the footer's first column needs a line | It is the site name and social icons since the cost line was removed |

---

## 2. Where things actually stand

Two properties share a name and a thesis. As of 2026-08-03 they also share a catalog.

| | Website | YouTube |
| --- | --- | --- |
| Assets | 11 published essays, **29** music posts | 29 songs, 8 playlists |
| Structure | 4 paths, 14 turn slots, 15 Sunday sits | 8 playlists, mirrored on `/music` |
| Overlap | **all 29 songs** | the same 29 songs |
| Missing | nothing | every essay ever written |
| Reach | not instrumented, unknown | roughly 20 to 95 views per video |
| Community surface | **none** | comments and community tab, **unused** |

Four facts drove this plan. The first is now closed.

~~**The catalogs are 90% disconnected.**~~ **Closed 2026-08-03.** Twenty-six songs lived on YouTube that the site could not see, while the Sunday Sit pool was three songs across four paths and `look-away` had none. All 29 songs are now on the site, every week of every path has a song, and `/music` browses by the same collections the channel uses.

**Ten essays carry the entire site.** Fourteen turn slots filled by 10 unique pieces, four doing double duty. This is the ceiling on everything.

**Neither property has reach yet.** The channel averages under 100 views; the site has no analytics. This is an early-stage catalog with no audience. Correcting my earlier advice: **YouTube is not yet a discovery engine.** It is a well-furnished empty room. For the next two quarters the traffic runs the other way, and YouTube search presence is a 2027 return.

**Neither property has anywhere for people to be together.** This is the gap the north star names. There is currently no rung above "Walk."

### Two things already built that this plan only finishes

The channel description already reads *"a place where worship and truth meet… Repentance isn't about performance. It's not a formula. It's a posture of the heart."* That is within a word of the site's headline. The positioning was already unified; only execution was split.

The playlist **"Stories Behind the Song | Intro + Song Series"** has two entries, and both are exactly the teaching-plus-song format Phase 3 needs. That format was prototyped a year ago.

---

## 3. The content engine

| Output | Rate | Rung it serves |
| --- | --- | --- |
| Essays | 2 to 4 per week, **published when a cycle completes** | Walk |
| Songs | at least 1 per week | Discover, and Sunday |
| YouTube teachings | at least 1 per week | Discover |

**Publish by completed cycle, not by drip.** Essays accumulate until a path's four turns are done, then the path ships as a unit. This is the better model: it removes the pressure to publish a half-formed idea to fill a Wednesday, and it means there is always a finished path in reserve. The newsletter still sends weekly, drawing from completed cycles.

At two to four essays a week, a four-turn cycle completes every one to two weeks. That is a new path roughly monthly, which is faster than the audience can consume them, so cycles will bank. Banking is the point.

### The real constraint, in your words

> *"I have been waffling because of other activities with Cortivus, the strategist, etc. I am trying to lead myself down this other path and would have plenty of time for the ministry if I would stop approaching the other priorities as urgent."*

That is the top risk in this plan and no process fixes it. What this document can do is make the cost of slipping visible: the newsletter is the only artifact with a deadline, and it is the forcing function for everything else. If the Wednesday send survives, the ministry survives a slow month. If it lapses, the cadence goes with it.

Recorded as a commitment, not a hope: **the Wednesday send is never cut.** When time is short, cut new paths first, then teachings, then songs. Never the send.

---

## 4. Phases and milestones

### Phase 0 — Reconcile and instrument (Aug 3 to Aug 16)

The catalogs stop being strangers and the site starts telling us things.

| Milestone | Due | Status |
| --- | --- | --- |
| 26 missing songs imported to the site | Aug 9 | **Done Aug 3.** `/music` now carries all 29 songs with local covers, built from real channel metadata |
| Sunday Sit model fixed | Aug 9 | **Done Aug 3.** `sundaySits` is one song per week, attached to its turn; all 15 weeks assigned; two build guards added |
| `/music` made navigable | not planned | **Done Aug 3.** Browse by the eight channel collections, each linking to its YouTube playlist. Latest-release banner is computed |
| Beehiiv wired worker-side | Aug 13 | open. `/walk` lands in Beehiiv with the `path` field; no API key client-side |
| Analytics installed | Aug 13 | open. events for walk-signup, path-start, turn-read, resource-download |
| One complete path banked | Aug 16 | open. four unpublished turns ready to send |

**Gate:** do not launch the newsletter without a banked cycle. This is the one hard gate.

Three of six done, all ahead of schedule. The catalogs are reconciled; what remains
is instrumentation and the writing buffer. Process for all of it is written up in
`docs/content-addition-guide.md`.

### Phase 1 — The rhythm (Aug 17 to Sep 27) — builds the *Walk* rung

| Milestone | Due | Done when |
| --- | --- | --- |
| First Wednesday turn sent | Aug 19 | list receives turn 1 of their chosen path |
| First Sunday sit sent | Aug 23 | song plus one question, pointing at YouTube |
| Week-five problem solved | Sep 6 | path completion routes into the standing track automatically |
| Two group leaders recruited | Sep 20 | two real people committed to piloting the curriculum |
| Cadence sustained six weeks | Sep 27 | 6 songs, 6 teachings, 12+ essays, zero missed sends |

Recruiting leaders in Phase 1 rather than Phase 2 is deliberate. A curriculum with nobody to pilot it is the most common way this kind of work stalls.

### Phase 2 — The room (Sep 28 to Nov 15) — builds the *Gather* rung

**Built from the book, not from a path.** `The Battle Within: Flesh to Fruit` is already six movements across roughly a hundred pages, which is a six-week small group without restructuring anything:

1. The Nature of the Flesh
2. The Fruit of the Spirit
3. The Irony of Autonomy and Surrender
4. Physical and Mental Health Impacts
5. Physiological Pathways
6. The Journey to Health

Paths stay four weeks and stay individual. Groups are six weeks and are the book. The two do not compete; the path is how someone arrives alone and the group is how they arrive with others.

| Milestone | Due | Done when |
| --- | --- | --- |
| Session structure approved | Oct 4 | one template: scripture, discussion questions, an activity, a going-deeper section, a song |
| Six sessions drafted | Nov 1 | facilitator notes per session, printable and web versions |
| `/groups` page live | Nov 8 | what a group is, how to start one, what you need, request the guide |
| Email gate live | Nov 8 | guide requires an address; lands in Beehiiv tagged `group-leader` |
| Two groups running | Nov 15 | both pilots underway, feedback captured |

### Phase 3 — The channel (Oct 5 to Dec 20) — builds the *Discover* rung

Runs parallel to Phase 2. Slow to pay off, which is why it starts before it is needed.

| Milestone | Due | Done when |
| --- | --- | --- |
| Playlists mirror paths | Oct 18 | one playlist per path, ordered to the weeks |
| Weekly teaching cadence held | ongoing | at least one non-music video per week from Oct 5 |
| Song premieres used as gatherings | Nov 1 | new songs premiere at a set time rather than publishing silently |
| Community tab in regular use | Nov 15 | weekly post tied to the Sunday question |
| All 10 turns on video | Dec 20 | each description links its turn |

Premieres and the community tab are the cheapest community surface available. They cost nothing, they are native to where subscribers already are, and they require no moderation infrastructure.

### Phase 4 — Belonging (Jan 2027)

Read the numbers. Decide whether the community needs an owned space (Discord, Circle) or whether groups plus the channel are carrying it. **Do not build an owned community platform before this gate.** An empty forum is worse than no forum, and moderation is a real cost for a solo operator.

---

## 5. Success metrics

Community-weighted on purpose. Subscribers who never finish week one are a number, not a ministry.

| Metric | Baseline (Aug 3) | Target (Jan 2027) |
| --- | --- | --- |
| **Groups running a curriculum** | 0 | **5** |
| **Group leaders equipped** | 0 | **12** |
| Path completion rate (week 1 to final turn) | unknown | 40% |
| Newsletter subscribers | 0 | 250 |
| Curriculum downloads | 0 | 40 |
| Published essays | 11 | 60 |
| Songs on both properties | 3 | 50 |
| YouTube teachings published | 0 | 20 |
| YouTube views per new teaching | n/a | 150 |

The top two are the north star made countable. Everything else is instrumentation.

---

## 5b. YouTube titling and packaging convention

### The insight this rests on

The four `forWhom` sentences on `/start-here` are written in the visitor's own first-person voice:

> *"I am worn out from trying to be good, and I do not know what else to try."*
> *"I keep going back to the same thing, no matter how many times I mean it."*
> *"I have been in church for years and I still do not know if it is mine."*
> *"I do not know how to stay honest about what is true without becoming cruel."*

**Those are search queries.** They are almost exactly what a person types into YouTube at 11pm. The site already did the hard work of naming the struggle in the sufferer's words; the channel simply has not used it. Every teaching title should start from that voice rather than from the topic name.

### The rule

Titles are read in three places, and all three truncate around 55 to 70 characters: search results, the sidebar, and mobile. Whatever matters must land before the first pipe.

**Teachings**

```
<the struggle, in the viewer's words> | <Path name>, Week N
```

- Hook lands in 55 characters or fewer. It is a person's sentence, not a subject heading.
- No genre words. No "Powerful," "Uplifting," "Epic," "Christian," "Anthem."
- No channel name. YouTube already shows it, and it costs truncation budget.
- Series signal after the pipe so playlists read coherently top to bottom.

Worked examples against the real turns:

| Turn | Title |
| --- | --- |
| Wired to Fail | `Why willpower keeps failing you \| Same Thing, Again, Week 1` |
| When the Rules Feel Like a Cage | `Worn out from trying to be good \| Rules Cage, Week 1` |
| All Ten Were Asleep | `In church for years, still not sure \| Not Sure It Took, Week 1` |
| The Wrong Question | `The question everyone is arguing past \| Look Away, Week 1` |
| Carrots, Sticks and the Heart of Stone | `Why rewards and punishment never changed you \| Rules Cage, Week 2` |

**Songs** keep the existing convention. Keyword stacking genuinely works for music discovery and there is no reason to break 29 videos' worth of what is already there. Two changes only: cap it at two segments rather than three, and drop the trailing "Voice of Repentance" where it appears.

```
<Song Title> | <Genre and theme, one segment>
```

**Stories Behind the Song** already exists as a playlist with two entries and needs no reinvention, only consistency:

```
<Song Title>, and the story behind it | <one-line hook>
```

### Packaging beyond the title

**Playlists are paths.** One playlist per path, named identically to the site, ordered to the weeks. A playlist is structurally the same object as a path, so this costs nothing and makes the two properties legible as one ministry.

**Thumbnails give the channel a visual system it currently lacks.** The four path cover images (`path01-cage`, `path02-return`, `path03-lamp`, `path04-away`) are already art-directed, already optimized, and already the visual identity of each path on the site. Using each as the thumbnail base for its path's teachings means a viewer recognizes a path on sight, on either property, before reading a word.

**The first two description lines are the only ones shown before "show more."** They must carry the hand-off to the path, not a keyword block. Everything else goes below the fold.

### How this serves the north star

A title written as the viewer's own sentence is an act of recognition, which is the first move of belonging. A title written as a keyword stack is an act of capture. The channel currently does the second because it was built to sell songs to strangers. Teachings are the rung where someone decides whether these are their people, so the packaging has to sound like a person and not a funnel.

---

## 6. Decisions

**Resolved 2026-08-03:**

1. **Paths are 4 weeks. Small groups are 6 weeks.** Groups add activities, deeper treatment, and material beyond the reading.
2. **Group curriculum is built from the book, not from the paths.** The six movements map to six sessions.
3. **Cadence:** 2 to 4 essays per week published by completed cycle; at least 1 song per week; at least 1 YouTube teaching per week.
4. **Newsletter identity:** sends as **Voice of Repentance**, with Troy as its writer. Not "Troy Sybert's newsletter."
5. **Platform:** acceptable. Money-forward concept is not.
6. **The group guide stands alone.** The book is the deepening, never the gate. A leader who cannot buy six copies can still run all six sessions. This keeps cost out of the *Gather* rung entirely and means the guide can be handed to anyone.
7. **YouTube titling:** see §5b. Teachings lead with the struggle in the viewer's own words; songs keep the existing keyword convention, trimmed.
8. **"Not a platform" removed from the About page**, 2026-08-03. "Not a personality" stays, which is the half that still holds and the half the north star depends on.

No open decisions.

---

## 7. Out of scope

- **Selah.** Parked. Scoped as a member chatbot; the membership does not exist yet. Revisit at the Phase 4 gate, when there may be a community to serve.
- **`/ai-ministry` and the pastor audience.** Different audience, different vocabulary. Kept off the Beehiiv list entirely, so a church leader evaluating AI never lands in a segment built for someone fighting a recurring sin. The three `*-series` drafts still need a publish-or-rework decision, but that is cleanup, not strategy.
- **Paid anything.** Unchanged. See `docs/redesign-paths.md` §5.6, §5.7, §6.
- **New paths before Phase 2 closes.** Reuse already sits at 40%. Essays first.
- **An owned community platform before Phase 4.**

---

## 8. Risks

| Risk | Severity | Mitigation |
| --- | --- | --- |
| Competing priorities reclaim the time | **High** | named above in your own words; the Wednesday send is the tripwire and is never cut |
| Essay cadence collapses | High | publish by completed cycle, bank a path before launch, cut new paths before cutting the send |
| Curriculum ships with nobody to pilot it | Medium | leaders recruited in Phase 1, not Phase 2 |
| YouTube stays under 100 views through December | Medium | expected; it is a 2027 return, not a Phase 3 metric |
| Community never coalesces because there is no room | Medium | premieres and community tab in Phase 3 cost nothing; owned platform deferred to Phase 4 on purpose |
| Book cost gates participation | Resolved | guide stands alone; book is the deepening, never the gate |
