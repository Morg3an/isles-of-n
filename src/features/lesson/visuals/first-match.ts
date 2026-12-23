import { messages } from '../../../../messages/en';
import { describeLook, toRounds, type Look, type SearchInput } from './search';

export const FIRST_NUMS: readonly number[] = [2, 5, 8, 8, 12, 16, 23, 23, 23, 23, 31, 38];

export const FIRST_CODE = `function findFirst(
  nums: number[],
  target: number,
): number {
  let lo = 0;
  let hi = nums.length - 1;
  let first = -1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] < target) {
      lo = mid + 1;
    } else {
      if (nums[mid] === target) first = mid;
      hi = mid - 1;
    }
  }
  return first;
}`;
const [SMALL, MATCH, BIG, END] = [10, 12, 13, 16];

/** `first` is the earliest match so far, this look included. */
export type FirstLook = Look & { first: number | null };

/** Every look, in order. Unlike `search`, it goes on after a match. */
export function searchFirst({ nums, target }: SearchInput): FirstLook[] {
  const looks: FirstLook[] = [];
  let lo = 0;
  let hi = nums.length - 1;
  let first: number | null = null;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const value = nums[mid];
    if (value === target) first = mid;
    looks.push({ lo, hi, mid, first });
    if (value !== undefined && value < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return [...looks, { lo, hi, mid: null, first }];
}

/** Which line of `FIRST_CODE` decided this look, counting from 0. */
export function highlightedMatch({ nums, target }: SearchInput, { mid }: FirstLook): number {
  const value = mid === null ? undefined : nums[mid];
  if (value === undefined) return END;
  return value === target ? MATCH : value < target ? SMALL : BIG;
}

export function describeMatch(input: SearchInput, look: FirstLook, index: number): string {
  if (look.mid === null && look.first !== null) return messages.search.firstIs(input.target, look.first);
  return describeLook(input, look, index, () => messages.search.match);
}

export const firstRounds = (input: SearchInput) => toRounds(input, searchFirst(input), describeMatch, highlightedMatch);
