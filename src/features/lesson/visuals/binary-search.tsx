import type { Json } from '../../../../content/types';
import { messages } from '../../../../messages/en';
import type { Visual } from '../player';
import * as css from './buoys.css';
import { describeMatch, FIRST_CODE, FIRST_NUMS, highlightedMatch, searchFirst, type FirstLook } from './first-match';
import { searchInput } from './rounds';
import { CODE, describeLook, highlighted, NUMS, search, type Look, type SearchInput } from './search';

interface RowProps {
  nums: readonly number[];
  look?: Look & Partial<FirstLook>;
  label: (index: number, n: number) => string;
  /** The number that is chosen, if one can be. */
  pressed?: number;
  indexes?: boolean;
  onTap?: (index: number, n: number) => void;
}

function Row({ nums, look, label, pressed, indexes, onTap }: RowProps) {
  return (
    <ol className={css.buoys}>
      {nums.map((n, i) => (
        <li key={i}>
          <button
            type="button"
            className={css.buoy}
            aria-label={label(i, n)}
            aria-pressed={pressed === undefined ? undefined : n === pressed}
            data-out={(look && (i < look.lo || i > look.hi)) || undefined}
            data-mid={i === look?.mid || undefined}
            disabled={!onTap}
            onClick={() => onTap?.(i, n)}
          >
            {n}
          </button>
          {/* The label and the sentence below say the same in words. */}
          <div aria-hidden="true" className={css.tags}>
            {[...(indexes ? [i] : []), ...(['lo', 'mid', 'hi', 'first'] as const).filter((name) => look?.[name] === i)].join('\n')}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Tapping a number searches for it. */
function Buoys({ input, state, choose }: { input: SearchInput; state: Look; choose: (input: SearchInput) => void }) {
  return (
    <div>
      <p>{messages.search.looking(input.target)}</p>
      <Row nums={input.nums} look={state} label={(_, n) => messages.search.choose(n)} pressed={input.target} onTap={(_, target) => choose({ ...input, target })} />
    </div>
  );
}

interface CellsProps { input: Json; round: number; field: string; onTap?: (index: number) => void }

/** For Predict: the same row after `round`, or before the first look. Tapping a number gives its index to `field`. */
function Cells({ input, round, field, onTap, trace }: CellsProps & { trace: (input: SearchInput) => readonly Look[] }) {
  const { nums, target } = searchInput.parse(input);
  return (
    <div>
      <p>{messages.search.target(target)}</p>
      <Row
        nums={nums}
        look={trace({ nums, target })[round]}
        indexes
        label={(i, n) => (onTap ? messages.trace.put(i, n, field) : messages.trace.cell(i, n))}
        onTap={onTap}
      />
    </div>
  );
}

export const SearchCells = (props: CellsProps) => <Cells {...props} trace={search} />;
export const FirstCells = (props: CellsProps) => <Cells {...props} trace={searchFirst} />;

export const binarySearch: Visual<SearchInput, Look> = {
  start: { nums: NUMS, target: 56 },
  code: CODE,
  trace: search,
  line: highlighted,
  describe: describeLook,
  cost({ nums, target }, looks) {
    const place = nums.indexOf(target);
    return messages.search.cost(place < 0 ? nums.length : place + 1, looks.filter((look) => look.mid !== null).length);
  },
  Picture: Buoys,
};

/** The same picture. Checking one by one also stops at the first match, so the cost reads the same. */
export const firstMatch: Visual<SearchInput, FirstLook> = {
  ...binarySearch,
  start: { nums: FIRST_NUMS, target: 23 },
  code: FIRST_CODE,
  trace: searchFirst,
  line: highlightedMatch,
  describe: describeMatch,
};
