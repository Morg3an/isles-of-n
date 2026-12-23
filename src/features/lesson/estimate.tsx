import * as z from 'zod/mini';
import { tellGenny } from '@/features/genny';
import { OptionButton, Panel } from '@/ui/kit';
import type { Growth } from '../../../content/types';
import { messages } from '../../../messages/en';
import { Code } from './code';
import type { StepProps } from './lesson-screen';
import * as css from './lesson.css';
import { useDraft } from './use-draft';

// From slowest growing to fastest, whatever order the lesson lists them in.
const GROWTHS = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'] as const satisfies readonly Growth[];
const tries = z.array(z.enum(GROWTHS));

export function Estimate({ id, step, onDone }: StepProps<'estimate'>) {
  // Every option tried so far. The last one is explained.
  const [tried, setTried] = useDraft(id, tries, []);
  const last = tried.at(-1);

  function pick(growth: Growth) {
    setTried([...tried.filter((one) => one !== growth), growth]);
    if (growth === step.answer) onDone();
    else tellGenny('answer:wrong');
  }

  return (
    <div className={css.columns}>
      <Panel>
        <div className={css.stack}>
          <h2 className={css.question}>{messages.estimate.question}</h2>
          <Code code={step.code} />
        </div>
      </Panel>
      <Panel>
        <div className={css.stack}>
          <div className={css.options}>
            {GROWTHS.filter((growth) => step.why[growth]).map((growth) => (
              <OptionButton key={growth} result={tried.includes(growth) ? (growth === step.answer ? 'right' : 'wrong') : undefined} onClick={() => pick(growth)}>
                {growth}
              </OptionButton>
            ))}
          </div>
          <p role="status">{last && step.why[last] && messages.estimate.why(last, step.why[last])}</p>
        </div>
      </Panel>
    </div>
  );
}
