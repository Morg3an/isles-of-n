import { messages } from '../../../../messages/en';
import type { Visual } from '../player';
import * as css from './buoys.css';
import { CODE, describeLook, highlighted, NUMS, search, type Look, type SearchInput } from './search';

/** Tapping a number searches for it. */
function Buoys({ input, state, choose }: { input: SearchInput; state: Look; choose: (input: SearchInput) => void }) {
  return (
    <div>
      <p>{messages.search.looking(input.target)}</p>
      <ol className={css.buoys}>
        {input.nums.map((n, i) => (
          <li key={i}>
            <button
              type="button"
              className={css.buoy}
              aria-label={messages.search.choose(n)}
              aria-pressed={n === input.target}
              data-out={i < state.lo || i > state.hi || undefined}
              data-mid={i === state.mid || undefined}
              onClick={() => choose({ ...input, target: n })}
            >
              {n}
            </button>
            {/* The sentence below says the same in words. */}
            <div aria-hidden="true" className={css.tags}>
              {(['lo', 'mid', 'hi'] as const).filter((name) => state[name] === i).join('\n')}
            </div>
          </li>
        ))}
      </ol>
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
