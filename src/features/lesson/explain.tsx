import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import * as z from 'zod/mini';
import { Button, Note, Panel } from '@/ui/kit';
import { messages } from '../../../messages/en';
import type { StepProps } from './lesson-screen';
import * as css from './lesson.css';
import { useDraft } from './use-draft';

/** Characters. A few sentences fit easily, and a save full of answers stays far below its limit. */
const LONGEST = 2_000;
/** About one short sentence. The game cannot tell more than that, and says so. */
const SHORTEST = 20;

const answer = z.object({ text: z.string(), ticked: z.array(z.number()) });

export function Explain({ id, step, done, onDone }: StepProps<'explain'>) {
  const [{ text, ticked }, setAnswer] = useDraft(id, answer, { text: '', ticked: [] });
  const [short, setShort] = useState(false);
  const question = useId();
  const model = useRef<HTMLHeadingElement>(null);
  const tooShort = text.trim().length < SHORTEST;

  function compare() {
    setShort(tooShort);
    if (tooShort) return;
    flushSync(onDone);
    // On a phone it opens below the screen.
    model.current?.focus();
  }

  return (
    <div className={css.columns}>
      <Panel>
        <div className={css.stack}>
          <h2 id={question} className={css.question}>{step.question}</h2>
          <textarea
            className={css.answer}
            aria-labelledby={question}
            maxLength={LONGEST}
            value={text}
            onChange={(event) => setAnswer({ text: event.target.value, ticked })}
          />
          <p role="status" className={css.message}>
            {short && tooShort && messages.explain.short}
            {text.length >= LONGEST && messages.explain.full}
          </p>
          <div className={css.row}>
            <Button onClick={compare}>{messages.explain.compare}</Button>
          </div>
        </div>
      </Panel>
      <Panel>
        <div className={css.stack}>
          <Note>{messages.explain.honest}</Note>
          {done && (
            <>
              <h2 ref={model} tabIndex={-1} className={css.question}>{messages.explain.model}</h2>
              <p>{step.model}</p>
              <fieldset className={css.points}>
                <legend className={css.question}>{messages.explain.points}</legend>
                {step.points.map((point, i) => (
                  <label key={point} className={css.point}>
                    <input
                      type="checkbox"
                      className={css.tick}
                      checked={ticked.includes(i)}
                      onChange={({ target }) => setAnswer({ text, ticked: target.checked ? [...ticked, i] : ticked.filter((one) => one !== i) })}
                    />
                    {point}
                  </label>
                ))}
              </fieldset>
            </>
          )}
        </div>
      </Panel>
    </div>
  );
}
