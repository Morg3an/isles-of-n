import { messages } from '../../../../messages/en';
import type { Round } from './rounds';

export const NUMS: readonly number[] = [2, 5, 8, 12, 16, 23, 31, 38, 45, 56, 72, 91];

export const CODE = `function search(
  nums: number[],
  target: number,
): number {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`;
const [FOUND, SMALL, BIG, MISSING] = [8, 9, 10, 12];

export interface SearchInput { nums: readonly number[]; target: number }
/** One look at the middle of what is left. `mid` is null once nothing is left. */
export type Look = { lo: number; hi: number; mid: number | null };

/** Every look, in order. */
export function search({ nums, target }: SearchInput): Look[] {
  const looks: Look[] = [];
  let lo = 0;
  let hi = nums.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const value = nums[mid];
    looks.push({ lo, hi, mid });
    if (value === undefined || value === target) return looks;
    if (value < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return [...looks, { lo, hi, mid: null }];
}

/** Which line of `CODE` decided this look, counting from 0. */
export function highlighted({ nums, target }: SearchInput, { mid }: Look): number {
  const value = mid === null ? undefined : nums[mid];
  if (value === undefined) return MISSING;
  return value === target ? FOUND : value < target ? SMALL : BIG;
}

export function describeLook({ nums, target }: SearchInput, { lo, hi, mid }: Look, index: number): string {
  const text = messages.search;
  const [from, to, value] = [nums[lo], nums[hi], mid === null ? undefined : nums[mid]];
  if (mid === null || from === undefined || to === undefined || value === undefined) return text.missing(target);
  const what = value === target ? text.found(mid) : value < target ? text.small : text.big;
  return text.look(index + 1, from, to, value, what);
}

/** Each look as a round of Predict, with the reason for every value. */
export function searchRounds(input: SearchInput): Round[] {
  const { nums, target } = input;
  const text = messages.search.why;
  const looks = search(input);
  return looks.map((look, i) => {
    const { lo, hi, mid } = look;
    const before = nums[looks[i - 1]?.mid ?? -1];
    const small = before !== undefined && before < target;
    return {
      answers: {
        lo: { value: lo, why: before === undefined ? text.first : small ? text.loMoved(before) : text.loStayed(before) },
        hi: { value: hi, why: before === undefined ? text.last(hi) : small ? text.hiStayed(before) : text.hiMoved(before) },
        mid: { value: mid, why: mid === null ? text.noMid : text.mid(lo, hi, mid) },
      },
      says: describeLook(input, look, i),
      line: highlighted(input, look),
    };
  });
}
