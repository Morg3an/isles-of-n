'use client';

import { useEffect, useEffectEvent, useState, type ReactNode } from 'react';
import { Button, Note, Panel } from '@/ui/kit';
import { messages } from '../../../messages/en';
import * as css from './lesson.css';

/** Something to step through. The player knows nothing else about it, so a new visual needs only one of these. */
export interface Visual<Input, State> {
  start: Input;
  code: string;
  /** Pure: every state from first to last, and never empty. */
  trace: (input: Input) => readonly State[];
  /** The line of `code` that this state is about, counting from 0. */
  line: (input: Input, state: State) => number;
  /** The state in words. It is what a screen reader hears, so it must say all that the picture shows. */
  describe: (input: Input, state: State, index: number) => string;
  /** Shown at the end: what this cost, next to the obvious way. */
  cost: (input: Input, states: readonly State[]) => string;
  /** `choose` starts again with another input. */
  Picture: (props: { input: Input; state: State; choose: (input: Input) => void }) => ReactNode;
}

/** Milliseconds for each state: long enough to read about 20 words. */
const PACE = 6000;

/** `onEnd` is called each time the player reaches the last state. */
export function Player<Input, State>({ visual, onEnd }: { visual: Visual<Input, State>; onEnd?: () => void }) {
  const { code, Picture } = visual;
  const [input, setInput] = useState(visual.start);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const states = visual.trace(input);
  const end = states.length - 1;
  const state = states[at];

  function go(to: number, last = end) {
    setAt(to);
    if (to < last) return;
    setPlaying(false);
    onEnd?.();
  }

  const next = useEffectEvent(() => go(at + 1));
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(next, PACE);
    return () => clearTimeout(timer);
  }, [playing, at, input]);

  function play() {
    if (at === end) go(0);
    setPlaying(!playing && end > 0);
  }

  function choose(chosen: Input) {
    const last = visual.trace(chosen).length - 1;
    setInput(chosen);
    setPlaying(last > 0);
    go(0, last);
  }

  /** Not `disabled`: that would take the keyboard off the button at the first or last state. */
  const step = (to: number, off: boolean) => ({
    'aria-disabled': off,
    onClick() {
      if (off) return;
      // The player has taken over, so it must not move on by itself.
      setPlaying(false);
      go(to);
    },
  });

  if (state === undefined) return null;
  const line = visual.line(input, state);
  return (
    <div className={css.columns}>
      <Panel>
        <div className={css.stack}>
          <Picture input={input} state={state} choose={choose} />
          <p role="status" className={css.sentence}>{visual.describe(input, state, at)}</p>
          <div className={css.row}>
            <Button kind="main" icon={playing ? undefined : 'play'} onClick={play}>{playing ? messages.player.pause : messages.player.play}</Button>
            <Button {...step(at + 1, at === end)}>{messages.player.step}</Button>
            <Button {...step(at - 1, at === 0)}>{messages.player.back}</Button>
            <Button {...step(0, at === 0)}>{messages.player.restart}</Button>
          </div>
          {at === end && <Note>{visual.cost(input, states)}</Note>}
        </div>
      </Panel>
      <Panel>
        {/* It can scroll sideways, so the keyboard has to reach it. */}
        <pre className={css.code} tabIndex={0} aria-label={messages.player.code} role="region">
          {code.split('\n').map((text, i) => (
            <span key={i} className={css.line} aria-current={i === line || undefined}>{text}</span>
          ))}
        </pre>
      </Panel>
    </div>
  );
}
