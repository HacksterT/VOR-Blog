import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { file, glob } from 'astro/loaders';

/** What the site search knows about a page. See docs/content-addition-guide.md. */
const search = z.object({
  /** One or two plain sentences on what it covers. */
  about: z.string().optional(),
  /** What someone who needs it would actually type. */
  for: z.array(z.string()).default([]),
  verses: z.array(z.string()).default([]),
  /** Leave it out of search, for example a second version of the same song. */
  hide: z.boolean().default(false),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string(),
    subtitle: z.string().optional(),
    tags: z.array(z.string()).default([]),
    coverImage: z.string().optional(),
    draft: z.boolean().default(false),
    /** Shared label for multi-part series (e.g. "Pronouns"). Posts with the same value are linked in seriesPart order. */
    series: z.string().optional(),
    /** 1-based part number within the series. */
    seriesPart: z.number().int().positive().optional(),
    search: search.optional(),
  }),
});

const story = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/story' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string(),
    chapter: z.number(),
    coverImage: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

/** Pages that are not posts but should be found by search. */
const searchPages = defineCollection({
  loader: file('src/data/search-pages.yaml'),
  schema: search.extend({
    title: z.string(),
    href: z.string(),
    /** Shown on the result, for example "Book · paid". */
    label: z.string(),
    about: z.string(),
    paid: z.boolean().default(false),
  }),
});

export const collections = { blog, story, searchPages };
