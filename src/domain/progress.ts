import type { SaveV1 } from './save';

/** What must be finished before each island opens, in the order of the table in docs/world.md. */
export const NEEDS: Readonly<Record<string, readonly string[]>> = {
  'type-cove': [],
  'array-row': ['type-cove'],
  'stack-tower': ['array-row'],
  'lighthouse-point': ['array-row'],
  'bucket-bay': ['array-row'],
  'queue-harbour': ['array-row'],
  'linked-lagoon': ['queue-harbour'],
  'twin-piers': ['array-row'],
  'sorting-sands': ['twin-piers'],
  'echo-caves': ['stack-tower'],
  'binary-canopy': ['echo-caves', 'lighthouse-point'],
  'heap-peak': ['binary-canopy'],
  'trie-thicket': ['binary-canopy', 'bucket-bay'],
  'graph-city': ['queue-harbour', 'binary-canopy'],
  'compass-rock': ['graph-city', 'heap-peak'],
  'union-atoll': ['graph-city'],
  'maze-of-returns': ['echo-caves'],
  'greedy-gulch': ['sorting-sands'],
  'memo-reef': ['maze-of-returns'],
  'bit-shoals': ['array-row'],
};

interface Lesson { id: string; steps: readonly string[] }
export interface Island<L extends Lesson> { id: string; name: string; needs: readonly string[]; lessons: readonly L[] }

/** What is open and finished, and the island to go to next. */
export function progress<L extends Lesson>(all: readonly Island<L>[], steps: SaveV1['steps']) {
  const counted = all.map((island) => {
    const lessons = island.lessons.map((lesson) => {
      const done = lesson.steps.filter((step) => `${island.id}/${lesson.id}/${step}` in steps).length;
      return { ...lesson, done, finished: done === lesson.steps.length };
    });
    return { ...island, lessons, finished: lessons.length > 0 && lessons.every(({ finished }) => finished) };
  });
  const finished = new Set(counted.filter((island) => island.finished).map(({ id }) => id));
  const islands = counted.map((island) => ({
    ...island,
    // Once started it stays open, or a new lesson on an earlier island would lock it again.
    open: island.needs.every((id) => finished.has(id)) || island.lessons.some(({ done }) => done > 0),
  }));
  const open = islands.filter((island) => island.open);
  const playable = open.filter(({ lessons }) => lessons.length > 0);
  return { islands, next: (playable.find((island) => !island.finished) ?? playable.at(-1) ?? open[0])?.id };
}
