import type { Outcome } from '@/runner/protocol';
import type { Json } from '../../../content/types';

function same(a: unknown, b: unknown): boolean {
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return a === b;
  const [left, right] = [Object.entries(a), new Map<string, unknown>(Object.entries(b))];
  return Array.isArray(a) === Array.isArray(b) && left.length === right.size && left.every(([key, value]) => right.has(key) && same(value, right.get(key)));
}

/** Did a test get the right answer? The page and the content checks both use this, so they always agree. */
export function passes(outcome: Outcome | undefined, expected: Json): boolean {
  if (outcome?.kind !== 'returned') return false;
  try {
    return same(JSON.parse(outcome.json), expected);
  } catch {
    return false; // `undefined`, `NaN` or a result that was cut
  }
}
