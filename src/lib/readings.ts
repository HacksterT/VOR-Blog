// The free readings and songs, in the order the site shows them: newest first,
// and the parts of a series in order. Reading time comes from the post bodies.
import { getCollection, type CollectionEntry } from 'astro:content';
import { readingTime } from '../utils/readingTime';

export interface Item {
  id: string;
  href: string;
  title: string;
  description: string;
  coverImage: string;
  minutes: number;
  date: Date;
  /** "Part 1 of 3" for a post in a series, otherwise empty. */
  part: string;
}

const hasTag = (post: CollectionEntry<'blog'>, tag: string) =>
  post.data.tags.some((t) => t.toLowerCase() === tag);

export const isSong = (post: CollectionEntry<'blog'>) => hasTag(post, 'music');
export const isShort = (post: CollectionEntry<'blog'>) => hasTag(post, 'short');

const newestFirst = (a: CollectionEntry<'blog'>, b: CollectionEntry<'blog'>) =>
  b.data.date.getTime() - a.data.date.getTime() ||
  (a.data.seriesPart ?? 0) - (b.data.seriesPart ?? 0);

async function items(keep: (post: CollectionEntry<'blog'>) => boolean): Promise<Item[]> {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).filter(keep).sort(newestFirst);
  return posts.map((post) => {
    const { series, seriesPart, title, description, coverImage, date } = post.data;
    const parts = series ? posts.filter((p) => p.data.series === series).length : 0;
    return {
      id: post.id,
      href: '/blog/' + post.id,
      title,
      description,
      coverImage: coverImage ?? '',
      minutes: readingTime(post.body ?? ''),
      date,
      part: series && seriesPart ? `Part ${seriesPart} of ${parts}` : '',
    };
  });
}

/** Every free reading. AI in Ministry essays are written for leaders and live on /ai-ministry. */
export const getReadings = () => items((p) => !isSong(p) && !isShort(p) && !hasTag(p, 'ai-ministry'));

/** One-minute reads: the row at the top of /read. */
export const getShorts = () => items(isShort);

export const getSongs = () => items(isSong);

/** The item with this id, or the newest when no id is given. A wrong id fails the build on purpose. */
export function featured(list: Item[], id: string | null): Item {
  const item = id ? list.find((i) => i.id === id) : list[0];
  if (!item) throw new Error(`src/data/featured.ts names "${id}", which is not published`);
  return item;
}
