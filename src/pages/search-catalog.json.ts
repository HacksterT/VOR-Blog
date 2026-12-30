// The master catalog for site search, assembled on every build from the `search:`
// section of each published post plus src/data/search-pages.yaml. Never edit the output.
import { getCollection } from 'astro:content';
import { songHref } from '../data/musicCollections';
import { getReadings, getShorts, getSongs, type Item } from '../lib/readings';
import type { CatalogEntry } from '../lib/searchMatch';

// Past this size the model gets slower and pickier results; see tasks/F05-site-search.md.
const SHORTLIST_AT = 150;

export async function GET() {
  const posts = new Map((await getCollection('blog')).map((p) => [p.id, p.data.search]));
  const missing: string[] = [];

  const entry = (item: Item, kind: 'reading' | 'song'): CatalogEntry[] => {
    const s = posts.get(item.id);
    if (s?.hide) return [];
    if (!s?.about || !s.for.length) missing.push(item.id);
    return [{
      id: item.id,
      title: item.title.split(' | ')[0],
      href: kind === 'song' ? songHref(item.id) : item.href,
      label: kind === 'song' ? 'Song' : `Reading · ${item.minutes} min`,
      kind,
      paid: false,
      about: s?.about ?? item.description,
      for: s?.for ?? [],
      verses: s?.verses ?? [],
    }];
  };

  const readings = [...(await getReadings()), ...(await getShorts())].flatMap((i) => entry(i, 'reading'));
  const songs = (await getSongs()).flatMap((i) => entry(i, 'song'));
  const pages = (await getCollection('searchPages'))
    .filter((p) => !p.data.hide)
    .map(({ id, data }): CatalogEntry => ({
      id, title: data.title, href: data.href, label: data.label, kind: 'page',
      paid: data.paid, about: data.about, for: data.for, verses: data.verses,
    }));

  const catalog = [...readings, ...pages, ...songs];
  const ids = new Set(catalog.map((e) => e.id));
  if (ids.size !== catalog.length) throw new Error('Two search entries share an id. Rename one in src/data/search-pages.yaml.');
  if (missing.length) console.warn(`[search] No search section, so using the description: ${missing.join(', ')}`);
  if (catalog.length > SHORTLIST_AT) console.warn(`[search] ${catalog.length} entries. Time to add the shortlist step in tasks/F05-site-search.md.`);

  return new Response(JSON.stringify(catalog), { headers: { 'Content-Type': 'application/json' } });
}
