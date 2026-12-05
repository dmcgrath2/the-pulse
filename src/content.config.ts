import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// The editor can save an empty optional field as "" or null. Treat both as "not set".
const blank = (v: unknown) => (v === '' || v === null ? undefined : v);
const optStr = () => z.preprocess(blank, z.string().optional());
const optNum = () => z.preprocess(blank, z.number().int().positive().optional());
const list = () => z.preprocess((v) => (v == null ? [] : v), z.array(z.string()));
const bool = (d: boolean) => z.preprocess((v) => (v == null ? d : v), z.boolean());

/*
  This file describes what each kind of content looks like.
  The editor at /admin (public/admin/config.yml) uses the same fields,
  so if you add a field here, add it there too.
*/

const issues = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/issues' }),
  schema: z.object({
    number: z.number().int().positive(),
    season: z.string(), // e.g. "Fall 2026"
    published: z.coerce.date(),
    cover: optStr(), // image path, e.g. /uploads/issue-06-cover.jpg
    coverArtist: optStr(),
  }),
});

const reviews = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/reviews' }),
  schema: z.object({
    title: z.string(),
    dek: z.string(), // one-sentence summary shown under the title
    issue: z.number().int().positive(),
    field: z.string(), // e.g. "Oncology"
    topics: list(),
    author: z.string(),
    authorYear: optStr(), // class year, e.g. "27"
    artist: z.string(),
    artistYear: optStr(),
    art: optStr(),
    artCaption: optStr(),
    published: z.coerce.date(),
    featured: bool(false),
    keyFindings: list(),
    references: list(),
    readMinutes: optNum(), // leave empty to calculate automatically
    draft: bool(false),
  }),
});

const flash = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/flash' }),
  schema: z.object({
    title: z.string(),
    issue: z.number().int().positive(),
    order: z.number().int().positive(), // position within the issue: 1, 2, 3...
    field: z.string(),
    finding: z.string(), // the one-sentence takeaway
    author: z.string(),
    artist: z.string(),
    art: optStr(),
    published: z.coerce.date(),
    readMinutes: optNum(),
    reference: optStr(),
    draft: bool(false),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    intro: optStr(),
  }),
});

export const collections = { issues, reviews, flash, pages };
