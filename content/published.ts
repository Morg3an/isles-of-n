import { allIslands } from './en/islands';
import type { Island } from './types';

export const withoutDrafts = (islands: readonly Island[]): Island[] =>
  islands.map((island) => ({ ...island, lessons: island.lessons.filter((lesson) => lesson.review.status === 'reviewed') }));

// Vercel sets VERCEL_ENV while it builds. Anything it does not call a preview hides drafts, the live site included.
export const showsDrafts = process.env.NODE_ENV !== 'production' || process.env.VERCEL_ENV === 'preview';

/**
 * What players can see.
 * Read it in server components and pass on what the page needs: the code of a client component would carry every draft.
 */
export const islands = showsDrafts ? allIslands : withoutDrafts(allIslands);
