import * as z from 'zod/mini';
import type { Json, VisualId } from '../../../../content/types';
import { messages } from '../../../../messages/en';
import { firstRounds } from './first-match';
import { searchRounds } from './search';

/** One round of Predict: a state of the visual, as questions. `value` is null when there is none. */
export interface Round {
  answers: Readonly<Record<string, { value: number | null; why: string }>>;
  /** What happened, in words, for after the player has answered. */
  says: string;
  /** The line of code it is about, counting from 0. */
  line: number;
}

const inOrder = (nums: readonly number[]) => nums.every((n, i) => n >= (nums[i - 1] ?? n));
export const searchInput = z.object({ nums: z.array(z.number()).check(z.refine(inOrder)), target: z.number() });

/** Every round a visual can ask about. Pure, because the content check uses it too. Throws if the input has the wrong shape. */
export const ROUNDS: Record<VisualId, (input: Json) => readonly Round[]> = {
  'binary-search': (input) => searchRounds(searchInput.parse(input)),
  'first-match': (input) => firstRounds(searchInput.parse(input)),
};

/** What the player typed, or undefined if it is not an answer yet. */
export function parseAnswer(text: string): number | null | undefined {
  const typed = text.trim().toLowerCase();
  if (typed === messages.trace.none) return null;
  return /^-?\d+$/.test(typed) ? Number(typed) : undefined;
}
