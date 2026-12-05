import { getCollection, type CollectionEntry } from 'astro:content';

export type Review = CollectionEntry<'reviews'>;
export type Flash = CollectionEntry<'flash'>;
export type Issue = CollectionEntry<'issues'>;

export const pad = (n: number) => String(n).padStart(2, '0');

/** Minutes to read, from the word count of the Markdown body (about 230 words a minute). */
export function readMinutes(entry: Review | Flash): number {
  if (entry.data.readMinutes) return entry.data.readMinutes;
  const words = (entry.body ?? '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

export async function getIssues(): Promise<Issue[]> {
  const all = await getCollection('issues');
  return all.sort((a, b) => b.data.number - a.data.number);
}

/** The newest issue is always the current one. */
export async function getCurrentIssue(): Promise<Issue> {
  const [current] = await getIssues();
  if (!current) throw new Error('Add at least one issue in src/content/issues.');
  return current;
}

export async function getReviews(issue?: number): Promise<Review[]> {
  const all = await getCollection('reviews', (r) => !r.data.draft);
  return all
    .filter((r) => issue === undefined || r.data.issue === issue)
    .sort((a, b) => b.data.issue - a.data.issue || +b.data.published - +a.data.published);
}

export async function getFlash(issue?: number): Promise<Flash[]> {
  const all = await getCollection('flash', (f) => !f.data.draft);
  return all
    .filter((f) => issue === undefined || f.data.issue === issue)
    .sort((a, b) => b.data.issue - a.data.issue || a.data.order - b.data.order);
}

export const reviewUrl = (r: Review) => `/reviews/${r.id}/`;
export const flashUrl = (f: Flash) => `/flash/${f.id}/`;
export const issueUrl = (n: number) => `/issues/${pad(n)}/`;

export function formatDate(d: Date) {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

/** All fields used across reviews and flash, most common first. */
export async function getFields(): Promise<string[]> {
  const counts = new Map<string, number>();
  for (const p of [...(await getReviews()), ...(await getFlash())]) {
    counts.set(p.data.field, (counts.get(p.data.field) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([f]) => f);
}
