import { expect, test } from 'vitest';
import { allIslands } from '../../../content/en/islands';
import { NEEDS } from '../../domain/progress';
import { ART } from './art';
import { PLACES } from './chart';

test('every island has a drawing, a place on the map and a rule for when it opens', () => {
  const ids = allIslands.map(({ id }) => id);
  expect(ids).toHaveLength(20);
  for (const known of [NEEDS, ART, PLACES]) expect(Object.keys(known).toSorted()).toEqual(ids.toSorted());
});

test('an island needs only islands that come before it, so every one can be reached', () => {
  const ids = allIslands.map(({ id }) => id);
  for (const [i, id] of ids.entries()) for (const need of NEEDS[id] ?? []) expect(ids.slice(0, i)).toContain(need);
});
