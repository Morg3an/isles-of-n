import { NEEDS } from '../../domain/progress';

export const SIZE = { width: 1180, height: 500 };

/** The middle of each island's shore, in pixels on the map. */
export const PLACES: Readonly<Record<string, readonly [x: number, y: number]>> = {
  'bit-shoals': [86, 106],
  'twin-piers': [254, 94],
  'sorting-sands': [422, 110],
  'greedy-gulch': [590, 92],
  'maze-of-returns': [758, 108],
  'memo-reef': [926, 96],
  'compass-rock': [1094, 110],
  'type-cove': [86, 264],
  'array-row': [254, 254],
  'stack-tower': [422, 268],
  'echo-caves': [590, 254],
  'binary-canopy': [758, 270],
  'heap-peak': [926, 264],
  'union-atoll': [1094, 260],
  'linked-lagoon': [86, 424],
  'queue-harbour': [254, 414],
  'lighthouse-point': [422, 430],
  'bucket-bay': [590, 416],
  'trie-thicket': [758, 430],
  'graph-city': [926, 424],
};

/** A dotted line from each island to the ones it opens. */
export const ROUTES = Object.entries(NEEDS).flatMap(([id, needs]) =>
  needs.flatMap((need) => {
    const [from, to] = [PLACES[need], PLACES[id]];
    if (!from || !to) return [];
    // A long line along a row would run behind the islands between, so it sags below them.
    const sag = from[1] - to[1] < 40 && to[0] - from[0] > 400 ? 150 : 14;
    return [`M${from.join(' ')}Q${(from[0] + to[0]) / 2} ${(from[1] + to[1]) / 2 + sag} ${to.join(' ')}`];
  }),
);
