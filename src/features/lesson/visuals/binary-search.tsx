import type { Json } from '../../../../content/types';
import { messages } from '../../../../messages/en';
import type { Visual } from '../player';
import * as css from './buoys.css';
import { searchInput } from './rounds';
import { CODE, describeLook, highlighted, NUMS, search, type Look, type SearchInput } from './search';

interface RowProps {
  nums: readonly number[];
  look?: Look;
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
            {[...(indexes ? [i] : []), ...(['lo', 'mid', 'hi'] as const).filter((name) => look?.[name] === i)].join('\n')}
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

/** For Predict: the same row after `round`, or before the first look. Tapping a number gives its index to `field`. */
export function SearchCells({ input, round, field, onTap }: { input: Json; round: number; field: string; onTap?: (index: number) => void }) {
  const { nums, target } = searchInput.parse(input);
  return (
    <div>
      <p>{messages.search.target(target)}</p>
      <Row
        nums={nums}
        look={search({ nums, target })[round]}
        indexes
        label={(i, n) => (onTap ? messages.trace.put(i, n, field) : messages.trace.cell(i, n))}
        onTap={onTap}
      />
    </div>
  );
}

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
