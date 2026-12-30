// The parts of site search that need no model. Used by the server function
// (functions/api/search.ts) and by the page itself if that function is unreachable.
export interface CatalogEntry {
  id: string;
  title: string;
  href: string;
  /** Small line on the result: "Reading · 10 min", "Song", "Book · paid". */
  label: string;
  kind: 'reading' | 'song' | 'page';
  paid: boolean;
  about: string;
  for: string[];
  verses: string[];
}

/** The picker under the search box. Anything else means everything. */
export const ofKind = (catalog: CatalogEntry[], kind: unknown) =>
  kind === 'reading' || kind === 'song' ? catalog.filter((e) => e.kind === kind) : catalog;

export const MAX_QUERY = 200;
export const MAX_RESULTS = 3;

// Fixed on purpose: nobody in danger should depend on a model's judgment.
const CRISIS = [
  /\bsuicid/,
  /\b(kill|hurt|harm|cut|cutt)(ing)? my ?self\b/,
  /\bkill(ing)? (him|her|them) ?sel(f|ves)\b/,
  /\bnever wake up\b/,
  /\b(want|wanna|going|ready|wish i could|rather) (to )?(die|be dead)\b(?! to (self|myself|sin|my))/,
  /\bwish i (was|were) (dead|never born)\b/,
  /\bend (it all|my life)\b/,
  /\b(don'?t|do not|dont|no longer) (want|wanna) (to )?(live|be alive|be here|exist|wake up)\b/,
  /\b(no reason|nothing left|no point) (to|in) (live|living)( for)?\b/,
  /\b(better|happier|better off|happier off)( if i (was|were|wasn'?t)( gone| dead| here| around)| without me| dead)\b/,
  /\bself[- ]harm/,
  /\btake my (own )?life\b/,
];

const plain = (s: string) => s.toLowerCase().replace(/[\u2018\u2019]/g, "'");

export const isCrisis = (q: string) => {
  const text = plain(q).replace(/\s+/g, ' ');
  return CRISIS.some((r) => r.test(text));
};

const STOP = new Set(
  ('a about all am an and any are as at be been but by can cant could did do does dont for from get god good has have help how i if im in is it ' +
    'its just know like me my need no not of on or our out really should site so some something that the their them there they this to up ' +
    'us want was we what when where who why will with would you your feel feeling keep one').split(' '),
);

const stem = (w: string) => w.replace(/(ing|ed|es|s)$/, (m, _s, at) => (at > 2 ? '' : m));

const words = (s: string) =>
  plain(s)
    .replace(/'/g, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !STOP.has(w))
    .map(stem);

/** Plain word matching. Weights: what people type, then title and verses, then the summary. */
export function keywordSearch(q: string, catalog: CatalogEntry[]): string[] {
  const terms = [...new Set(words(q))];
  if (!terms.length) return [];
  const scored = catalog.map((e, i) => {
    const fields: [number, Set<string>][] = [
      [3, new Set(words(e.for.join(' ')))],
      [3, new Set(words(e.title + ' ' + e.verses.join(' ')))],
      [1, new Set(words(e.about))],
    ];
    let score = 0;
    for (const t of terms) score += Math.max(0, ...fields.map(([w, set]) => (set.has(t) ? w : 0)));
    return { id: e.id, score: score && score + (e.kind === 'reading' ? 0.5 : 0) - (e.paid ? 0.5 : 0), i };
  });
  const best = Math.max(...scored.map((s) => s.score));
  return scored
    .filter((s) => s.score >= 1.5 && s.score >= best * 0.3)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, MAX_RESULTS)
    .map((s) => s.id);
}
