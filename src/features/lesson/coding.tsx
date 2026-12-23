import { useEffect, useEffectEvent, useId, useRef, useState } from 'react';
import * as z from 'zod/mini';
import { watchCode } from '@/detect/watch';
import { tellGenny, usePerch } from '@/features/genny';
import { cancelRun, runTests } from '@/runner/host';
import type { Outcome, Result as TestResult } from '@/runner/protocol';
import { Button, Panel, Result } from '@/ui/kit';
import type { TestCase, VisualId } from '../../../content/types';
import { messages } from '../../../messages/en';
import { Code } from './code';
import type { createEditor } from './editor';
import { PLAYERS } from './learn';
import type { StepProps } from './lesson-screen';
import * as css from './lesson.css';
import { passes } from './passes';
import { useDraft } from './use-draft';

const text = messages.coding;

/** Characters. Far more than a lesson needs, and always below the limits of a save and of the runner. */
const LONGEST = 8_000;
const draft = z.string().check(z.maxLength(LONGEST));

/** Fix and Build. `visual` is the lesson's own, to open beside the code. */
export function Coding({ id, step, onDone, visual }: StepProps<'fix' | 'build'> & { visual?: VisualId }) {
  const { starter, entry, tests } = step;
  const [code, setCode] = useDraft(id, draft, starter);
  const [{ results, said }, setRun] = useState<{ results: readonly (TestResult | undefined)[]; said: string }>({ results: [], said: '' });
  const [full, setFull] = useState(false);
  const [beforeReset, setBeforeReset] = useState<string>();
  const [isOpen, setIsOpen] = useState(false);
  const watch = useRef<ReturnType<typeof watchCode>>(undefined);
  const keys = useId();
  const canUndo = beforeReset !== undefined && code === starter;

  useEffect(() => {
    const started = watchCode((name) => tellGenny(`detect:${name}`));
    watch.current = started;
    return () => {
      started.stop();
      cancelRun();
    };
  }, []);

  function edit(next: string) {
    setFull(false);
    // The editor also reports what the page itself put in it.
    if (next === code) return;
    setCode(next);
    watch.current?.changed(next);
  }

  function reset() {
    setBeforeReset(code);
    edit(canUndo ? beforeReset : starter);
    // The results are about the code that has just gone.
    cancelRun();
    setRun({ results: [], said: '' });
  }

  async function run() {
    const found: TestResult[] = [];
    setFull(false);
    setRun({ results: [], said: text.running });
    const ending = await runTests(code, entry, tests.map(({ args }) => args), (index, result) => {
      found[index] = result;
      setRun({ results: [...found], said: text.running });
    });
    const finish = (message: string) => setRun({ results: found, said: message });
    // A newer run has taken over, or the step has closed.
    if (ending.kind === 'cancelled') return;
    if (ending.kind === 'syntax-error') {
      finish(text.syntaxError(ending.line, ending.message));
      return tellGenny('run:syntax-error');
    }
    if (ending.kind !== 'finished') return finish(text.broken);

    const failed = tests.filter(({ expected }, i) => !passes(found[i]?.outcome, expected)).length;
    finish(failed ? text.failed(failed, tests.length) : text.allPassed(tests.length));
    if (found.some(({ outcome }) => outcome.kind === 'timed-out')) tellGenny('run:timed-out');
    else if (failed) tellGenny('run:some-failed', failed);
    else tellGenny('run:all-passed');
    if (!failed) onDone();
  }

  return (
    <>
      <div className={css.columns}>
        <Panel ref={usePerch(80)}>
          <div className={css.stack}>
            <h2 className={css.question}>{step.prompt}</h2>
            <Editor code={code} describedBy={keys} onChange={edit} onFull={() => setFull(true)} />
            <p id={keys}>{text.keys}</p>
            <div className={css.row}>
              <Button kind="main" icon="play" onClick={() => void run()}>{text.run}</Button>
              <Button aria-disabled={code === starter && !canUndo} onClick={() => (code !== starter || canUndo) && reset()}>
                {canUndo ? text.undoReset : text.reset}
              </Button>
            </div>
            <p role="status">{full ? text.full(LONGEST) : said}</p>
          </div>
        </Panel>
        <Panel ref={usePerch()}>
          <div className={css.stack}>
            <h2 className={css.question}>{text.tests}</h2>
            <ul className={css.lines}>
              {tests.map((test, i) => <Test key={i} entry={entry} test={test} result={results[i]} />)}
            </ul>
          </div>
        </Panel>
      </div>
      {visual && (
        <>
          <div className={css.row}>
            <Button aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>{text.visual}</Button>
          </div>
          {isOpen && PLAYERS[visual]()}
        </>
      )}
    </>
  );
}

function Test({ entry, test: { args, expected, note }, result }: { entry: string; test: TestCase; result: TestResult | undefined }) {
  const call = `${entry}(${args.map((arg) => JSON.stringify(arg)).join(', ')})`;
  return (
    <li className={css.test}>
      <code>{text.call(call, JSON.stringify(expected))}</code>
      {note && <span>{note}</span>}
      {result && <Result result={passes(result.outcome, expected) ? 'right' : 'wrong'}>{describe(result.outcome, expected)}</Result>}
      {result && result.logs.length > 0 && (
        // It can scroll, so the keyboard has to reach it.
        <pre className={css.logs} tabIndex={0} role="region" aria-label={text.printed(call)}>{result.logs.join('\n')}</pre>
      )}
    </li>
  );
}

function describe(outcome: Outcome, expected: TestCase['expected']): string {
  if (outcome.kind === 'timed-out') return text.timedOut;
  if (outcome.kind === 'threw') return text.threw(outcome.message.slice(0, 200));
  return passes(outcome, expected) ? text.passed : text.got(outcome.json.slice(0, 200));
}

interface EditorProps {
  code: string;
  describedBy: string;
  onChange: (code: string) => void;
  onFull: () => void;
}

/** Shows the code at once, and the editor when it has loaded. If it cannot load, a plain text box does the job. */
function Editor({ code, describedBy, onChange, onFull }: EditorProps) {
  const box = useRef<HTMLDivElement>(null);
  const editor = useRef<ReturnType<typeof createEditor>>(undefined);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');

  const change = useEffectEvent(onChange);
  const refuse = useEffectEvent(onFull);
  const start = useEffectEvent((create: typeof createEditor, parent: HTMLElement) => {
    editor.current = create({ parent, code, longest: LONGEST, label: text.editor, describedBy, onChange: (next) => change(next), onFull: () => refuse() });
    setState('ready');
  });

  useEffect(() => {
    let gone = false;
    import('./editor').then(
      (loaded) => void (!gone && box.current && start(loaded.createEditor, box.current)),
      () => !gone && setState('failed'),
    );
    return () => {
      gone = true;
      editor.current?.destroy();
    };
  }, []);

  useEffect(() => editor.current?.show(code), [code]);

  return (
    <>
      {state === 'loading' && <Code code={code} />}
      {state === 'failed' && (
        <textarea
          className={`${css.answer} ${css.plainEditor}`}
          aria-label={text.editor}
          spellCheck={false}
          autoCapitalize="off"
          maxLength={LONGEST}
          value={code}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      <div ref={box} className={css.editor} hidden={state !== 'ready'} />
    </>
  );
}
