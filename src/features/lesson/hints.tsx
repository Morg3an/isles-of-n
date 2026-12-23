import { useState } from 'react';
import { useGennyHint } from '@/features/genny';
import { Button } from '@/ui/kit';
import { messages } from '../../../messages/en';
import * as css from './lesson.css';

/** Shows one more hint for each press. They cost nothing, so nothing is saved. */
export function Hints({ hints }: { hints: readonly string[] }) {
  const [shown, setShown] = useState(0);
  // Genny has the next one too. Once all are shown, she repeats the last.
  useGennyHint(hints[Math.min(shown, hints.length - 1)] ?? messages.genny.noHint);
  const off = shown === hints.length;
  return (
    <>
      <div role="status" className={css.message}>
        {shown > 0 && (
          <ol className={css.hints}>
            {hints.slice(0, shown).map((hint) => <li key={hint}>{hint}</li>)}
          </ol>
        )}
      </div>
      <div className={css.row}>
        {/* Not `disabled`: that would take the keyboard off the button at the last hint. */}
        <Button aria-disabled={off} onClick={() => !off && setShown(shown + 1)}>
          {off ? messages.hints.none : messages.hints.more(shown)}
        </Button>
      </div>
    </>
  );
}
