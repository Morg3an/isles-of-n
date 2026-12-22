import { allIslands } from './en/islands';
import type { Island } from './types';

export const withoutDrafts = (islands: readonly Island[]): Island[] =>
  islands.map((island) => ({ ...island, lessons: island.lessons.filter((lesson) => lesson.review.status === 'reviewed') }));

/**
 * What players can see. Drafts appear only on the development server.
 * Read it in server components and pass on what the page needs: the code of a client component would carry every draft.
 */
export const islands = process.env.NODE_ENV === 'production' ? withoutDrafts(allIslands) : allIslands;
