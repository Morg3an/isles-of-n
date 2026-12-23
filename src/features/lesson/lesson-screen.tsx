'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { finishStep } from '@/domain/save';
import { Genny, usePerch } from '@/features/genny';
import { updateSave, useSave } from '@/features/save';
import { Button, Panel, Steps } from '@/ui/kit';
import { button } from '@/ui/kit.css';
import type { Step } from '../../../content/types';
import { messages } from '../../../messages/en';
import { Coding } from './coding';
import { Estimate } from './estimate';
import { Explain } from './explain';
import { Hints } from './hints';
import { Learn } from './learn';
import * as css from './lesson.css';
import { Order } from './order';
import { Predict } from './predict';

/** What every step's screen gets. `id` is the step's place in a save, such as "lighthouse-point/halving/learn". */
export interface StepProps<Kind extends Step['kind']> {
  id: string;
  step: Extract<Step, { kind: Kind }>;
  done: boolean;
  onDone: () => void;
}

/** One step at a time. `path` is the lesson's place in a save, such as "lighthouse-point/halving". */
export function LessonScreen({ path, title, steps }: { path: string; title: string; steps: readonly Step[] }) {
  const { steps: finished, settings } = useSave().save;
  const [chosen, setChosen] = useState<string>();
  const section = useRef<HTMLElement>(null);
  const perch = usePerch(84);
  const top = usePerch(88);

  const isDone = (step: Step) => `${path}/${step.id}` in finished;
  // Coming back opens the first step that is not finished.
  const step = steps.find((one) => one.id === chosen) ?? steps.find((one) => !isDone(one)) ?? steps[0];
  if (!step) return null;
  // After the last step, back to one that was skipped.
  const next = steps[steps.indexOf(step) + 1] ?? steps.find((one) => !isDone(one));
  const label = (one: Step) => {
    const name = messages.lesson.kinds[one.kind];
    const same = steps.filter(({ kind }) => kind === one.kind);
    return same.length > 1 ? messages.lesson.numbered(name, same.indexOf(one) + 1) : name;
  };
  const id = `${path}/${step.id}`;
  const shared = { id, done: isDone(step), onDone };

  function onDone() {
    // Stay here: without a choice, finishing this step would open the next one.
    setChosen(step?.id);
    updateSave((save) => finishStep(save, id, new Date()));
  }

  function goOn(to: string) {
    // The button is about to disappear, so the keyboard moves to the top of the new step.
    flushSync(() => setChosen(to));
    section.current?.focus();
  }

  return (
    <>
      {/* The free space beside the title, so she is there from the start. */}
      <div ref={top}>
        <Steps
          lesson={title}
          steps={steps.map((one) => ({ id: one.id, label: label(one), done: isDone(one) }))}
          current={step.id}
          onSelect={setChosen}
        />
      </div>
      <section
        ref={section}
        key={step.id}
        tabIndex={-1}
        aria-label={label(step)}
        className={css.stack}
        // Stay on this step once it is in use, even if another tab finishes it.
        onFocusCapture={() => setChosen(step.id)}
      >
        {step.kind === 'learn' && <Learn step={step} {...shared} />}
        {step.kind === 'estimate' && <Estimate step={step} {...shared} />}
        {step.kind === 'predict' && <Predict step={step} {...shared} />}
        {step.kind === 'order' && <Order step={step} {...shared} />}
        {step.kind === 'explain' && <Explain step={step} {...shared} />}
        {(step.kind === 'fix' || step.kind === 'build') && (
          <Coding step={step} {...shared} visual={step.kind === 'build' ? steps.find((one) => one.kind === 'learn')?.visual : undefined} />
        )}
        <Panel ref={perch}>
          <div className={css.stack}>
            <Hints hints={step.hints} />
            {shared.done && next && (
              <div className={css.row}>
                <Button kind="main" onClick={() => goOn(next.id)}>{messages.lesson.next(label(next))}</Button>
              </div>
            )}
            <p role="status" className={css.message}>{!next && messages.lesson.finished(title)}</p>
            {!next && (
              <div className={css.row}>
                <Link href="/map" className={button.main}>{messages.lesson.toMap}</Link>
              </div>
            )}
          </div>
        </Panel>
      </section>
      <Genny setting={settings.genny} />
    </>
  );
}
