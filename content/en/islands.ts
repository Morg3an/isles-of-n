import type { Island } from '../types';
import { lighthousePoint } from './lighthouse-point/island';

/** On the map, but with nothing to play yet. It gets its own folder with its first lesson. */
const empty = (id: string, name: string): Island => ({ id, name, lessons: [], links: [] });

/** Everything, drafts included, in the order of the table in docs/world.md. Pages read `content/published.ts` instead. */
export const allIslands: readonly Island[] = [
  empty('type-cove', 'Type Cove'),
  empty('array-row', 'Array Row'),
  empty('stack-tower', 'Stack Tower'),
  lighthousePoint,
  empty('bucket-bay', 'Bucket Bay'),
  empty('queue-harbour', 'Queue Harbour'),
  empty('linked-lagoon', 'Linked Lagoon'),
  empty('twin-piers', 'Twin Piers'),
  empty('sorting-sands', 'Sorting Sands'),
  empty('echo-caves', 'Echo Caves'),
  empty('binary-canopy', 'Binary Canopy'),
  empty('heap-peak', 'Heap Peak'),
  empty('trie-thicket', 'Trie Thicket'),
  empty('graph-city', 'Graph City'),
  empty('compass-rock', 'Compass Rock'),
  empty('union-atoll', 'Union Atoll'),
  empty('maze-of-returns', 'Maze of Returns'),
  empty('greedy-gulch', 'Greedy Gulch'),
  empty('memo-reef', 'Memo Reef'),
  empty('bit-shoals', 'Bit Shoals'),
];
