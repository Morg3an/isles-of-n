import { useRef, useState, type ComponentType } from 'react';
import { flushSync } from 'react-dom';
import * as z from 'zod/mini';
import { tellGenny } from '@/features/genny';
import { Button, Panel, Result } from '@/ui/kit';
import type { Json, Step, VisualId } from '../../../content/types';
import { messages } from '../../../messages/en';
import { Code } from './code';
import type { StepProps } from './lesson-screen';
import * as css from './lesson.css';
import { useDraft } from './use-draft';
import { FirstCells, SearchCells } from './visuals/binary-search';
import { FIRST_CODE } from './visuals/first-match';
import { parseAnswer, ROUNDS } from './visuals/rounds';
import { CODE } from './visuals/search';

interface PictureProps {
  input: Json;
  /** The last round that was played, or -1. */
  round: number;
  /** Where a tapped number goes. */
  field: string;
  onTap?: (index: number) => void;
}
const PICTURES: Record<VisualId, { code: string; Picture: ComponentType<PictureProps> }> = {
  'binary-search': { code: CODE, Picture: SearchCells },
  'first-match': { code: FIRST_CODE, Picture: FirstCells },
};

/** What was typed, for each round that was started, and how many of those were checked. */
const work = z.object({ rows: z.array(z.array(z.string())), checked: z.number() });

export function Trace({ id, step, onDone }: StepProps<'predict'> & { step: Extract<Step, { mode: 'trace' }> }) {
  const { fields } = step;
  const { code, Picture } = PICTURES[step.visual];
  const rounds = ROUNDS[step.visual](step.input).slice(0, step.rounds);
  const text = messages.trace;

  const [{ rows, checked }, save] = useDraft(id, work, { rows: [], checked: 0 });
  const [active, setActive] = useState(0);
  const [missing, setMissing] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  // A saved draft can come from an imported file, so the round may not exist.
  const at = Math.min(Math.max(rows.length, 1), rounds.length) - 1;
  const isChecked = checked > at;
  const isLast = at === rounds.length - 1;
  const typed = (round: number, field: number) => rows[round]?.[field] ?? '';
  const isRight = (round: number, field: number) => parseAnswer(typed(round, field)) === rounds[round]?.answers[fields[field] ?? '']?.value;
  const rightRounds = rounds.filter((_, round) => fields.every((_, field) => isRight(round, field))).length;
  const played = rounds[isChecked ? at : at - 1];
  const target = fields[active] ?? '';

  function fill(field: number, value: string) {
    setMissing(false);
    save({ rows: [...rows.slice(0, at), fields.map((_, i) => (i === field ? value : typed(at, i)))], checked });
  }

  function tap(value: string) {
    fill(active, value);
    setActive((active + 1) % fields.length);
  }

  function check() {
    const empty = fields.findIndex((_, i) => parseAnswer(typed(at, i)) === undefined);
    setMissing(empty >= 0);
    if (empty >= 0) return setActive(empty);
    save({ rows, checked: at + 1 });
    if (!fields.every((_, field) => isRight(at, field))) tellGenny('answer:wrong');
    if (isLast) onDone();
  }

  function goOn() {
    // The keyboard and screen readers start again at the top.
    flushSync(() => {
      setActive(0);
      save(isLast ? { rows: [], checked: 0 } : { rows: [...rows, []], checked });
    });
    heading.current?.focus();
  }

  return (
    <div className={css.columns}>
      <Panel>
        <div className={css.stack}>
          <h2 ref={heading} tabIndex={-1} className={css.question}>{text.round(at + 1, rounds.length)}</h2>
          <Picture input={step.input} round={isChecked ? at : at - 1} field={target} onTap={isChecked ? undefined : (index) => tap(String(index))} />
          {played && <p>{played.says}</p>}
          {!isChecked && <p>{text.how(target)}</p>}
          <div className={css.fields}>
            {fields.map((name, i) => (
              <label key={name} className={css.field}>
                {name}
                <input
                  className={css.value}
                  value={typed(at, i)}
                  readOnly={isChecked}
                  maxLength={12}
                  autoComplete="off"
                  autoCapitalize="none"
                  data-active={(!isChecked && i === active) || undefined}
                  onFocus={() => setActive(i)}
                  onChange={(event) => fill(i, event.target.value)}
                />
                {isChecked && (isRight(at, i) ? <Result result="right" /> : <Result result="wrong">{text.wrong}</Result>)}
              </label>
            ))}
          </div>
          <div role="status">
            {missing && <p>{text.fill}</p>}
            {isChecked && fields.every((_, i) => isRight(at, i)) && <p>{text.allRight}</p>}
            {isChecked &&
              fields.map((name, i) => {
                const answer = rounds[at]?.answers[name];
                return answer && !isRight(at, i) && <p key={name}>{text.correction(name, String(answer.value ?? text.none), answer.why)}</p>;
              })}
            {isChecked && isLast && <p>{text.score(rightRounds, rounds.length)}</p>}
          </div>
          <div className={css.row}>
            {/* One button, so the keyboard keeps its place when the round is checked. */}
            <Button kind="main" onClick={isChecked ? goOn : check}>{isChecked ? (isLast ? text.again : text.next) : text.check}</Button>
            {!isChecked && <Button onClick={() => tap(text.none)}>{text.putNone(target)}</Button>}
          </div>
        </div>
      </Panel>
      <Panel>
        <Code code={code} line={played?.line} />
      </Panel>
    </div>
  );
}
