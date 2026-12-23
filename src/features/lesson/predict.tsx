import * as z from 'zod/mini';
import { tellGenny } from '@/features/genny';
import { OptionButton, Panel } from '@/ui/kit';
import type { Step } from '../../../content/types';
import { messages } from '../../../messages/en';
import { Code } from './code';
import type { StepProps } from './lesson-screen';
import * as css from './lesson.css';
import { Trace } from './trace';
import { useDraft } from './use-draft';

export function Predict({ step, ...rest }: StepProps<'predict'>) {
  return step.mode === 'trace' ? <Trace step={step} {...rest} /> : <Output step={step} {...rest} />;
}

const tries = z.array(z.number());

function Output({ id, step, onDone }: StepProps<'predict'> & { step: Extract<Step, { mode: 'output' }> }) {
  // The place in the list of every option tried so far. The last one is explained.
  const [tried, setTried] = useDraft(id, tries, []);

  return (
    <div className={css.columns}>
      <Panel>
        <div className={css.stack}>
          <h2 className={css.question}>{messages.output.question}</h2>
          <Code code={step.code} />
        </div>
      </Panel>
      <Panel>
        <div className={css.stack}>
          <div className={css.options}>
            {step.options.map(({ text, correct }, i) => (
              <OptionButton
                key={i}
                result={tried.includes(i) ? (correct ? 'right' : 'wrong') : undefined}
                onClick={() => {
                  setTried([...tried.filter((one) => one !== i), i]);
                  if (correct) onDone();
                  else tellGenny('answer:wrong');
                }}
              >
                <code>{text}</code>
              </OptionButton>
            ))}
          </div>
          <p role="status">{step.options[tried.at(-1) ?? -1]?.why}</p>
        </div>
      </Panel>
    </div>
  );
}
