import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { flushSync } from 'react-dom';
import * as z from 'zod/mini';
import { Icon } from '@/ui/icons/icon';
import { tellGenny } from '@/features/genny';
import { Button, IconButton, Panel, Result } from '@/ui/kit';
import { messages } from '../../../messages/en';
import type { StepProps } from './lesson-screen';
import * as css from './lesson.css';
import { isOrder, mark, moveLine, startOrder, type Order as Lines } from './order-lines';
import { useDraft } from './use-draft';

/** `checked` is how the lines were at the last check. */
const work = z.object({ order: z.array(z.number()), checked: z.array(z.number()) });

/** A line under the mouse or a finger. The list changes only when it is let go. All lengths are in pixels. */
interface Drag {
  from: number;
  to: number;
  startY: number;
  by: number;
  /** The middle of every line when the drag began. */
  middles: readonly number[];
  height: number;
}

export function Order({ id, step, onDone }: StepProps<'order'>) {
  const text = messages.order;
  const all = [...step.lines, ...(step.extra ?? [])];
  const count = all.length;

  const [draft, save] = useDraft(id, work, { order: [], checked: [] });
  // A saved draft can come from an imported file.
  const order = isOrder(draft.order, count) ? draft.order : startOrder(count);
  const checked = isOrder(draft.checked, count) ? draft.checked : [];
  const marks = mark(checked, step.lines, step.alsoCorrect, step.extra);
  const wrong = marks.filter((right) => !right).length;
  const same = checked.length > 0 && order.every((line, i) => checked[i] === line);

  const [drag, setDrag] = useState<Drag>();
  // The line the keyboard has lifted, and the order to go back to.
  const [lifted, setLifted] = useState<{ line: number; before: Lines }>();
  const [said, setSaid] = useState('');

  function put(next: Lines) {
    flushSync(() => save({ order: [...next], checked: [...checked] }));
    // The browser does not follow a line moved by keyboard off the screen.
    // Safari does not focus a clicked button, so the focus can be outside the lines.
    document.activeElement?.closest('li')?.scrollIntoView({ block: 'nearest' });
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= count || to === from) return;
    put(moveLine(order, from, to));
    setSaid(text.moved(to + 1, count));
  }

  function lift(line: number, place: number) {
    const drop = lifted?.line === line;
    setLifted(drop ? undefined : { line, before: order });
    setSaid((drop ? text.dropped : text.lifted)(place + 1, count));
  }

  function press(event: KeyboardEvent, line: number, place: number) {
    if (lifted?.line !== line) return;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      move(place, place + (event.key === 'ArrowUp' ? -1 : 1));
    } else if (event.key === 'Escape') {
      put(lifted.before);
      setLifted(undefined);
      setSaid(text.cancelled(lifted.before.indexOf(line) + 1, count));
    }
  }

  function grab(event: PointerEvent<HTMLButtonElement>, from: number) {
    const row = event.currentTarget.parentElement;
    if (event.button !== 0 || !event.isPrimary || !row?.parentElement) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setLifted(undefined);
    const boxes = [...row.parentElement.children].map((one) => one.getBoundingClientRect());
    const gap = (boxes[1]?.top ?? 0) - (boxes[0]?.bottom ?? 0);
    const middles = boxes.map(({ top, height }) => top + height / 2);
    setDrag({ from, to: from, startY: event.pageY, by: 0, middles, height: row.offsetHeight + gap });
  }

  function pull(event: PointerEvent) {
    if (!drag || !event.isPrimary) return;
    const by = event.pageY - drag.startY;
    const middle = (drag.middles[drag.from] ?? 0) + by;
    // A line gives way when the middle of the dragged one passes its middle.
    setDrag({ ...drag, by, to: drag.middles.filter((one, i) => i !== drag.from && one < middle).length });
  }

  /** A second finger does not end the drag of the first. */
  function release(event: PointerEvent) {
    if (!drag || !event.isPrimary) return;
    setDrag(undefined);
    if (event.type === 'pointerup') move(drag.from, drag.to);
  }

  function shift(place: number): number {
    if (!drag) return 0;
    const { from, to, by, height } = drag;
    if (place === from) return by;
    if (place > from && place <= to) return -height;
    return place < from && place >= to ? height : 0;
  }

  function check() {
    save({ order: [...order], checked: [...order] });
    setSaid('');
    if (mark(order, step.lines, step.alsoCorrect, step.extra).every(Boolean)) onDone();
    else tellGenny('answer:wrong');
  }

  return (
    <Panel>
      <div className={css.stack}>
        <h2 className={css.question}>{step.prompt}</h2>
        <p>{text.how}</p>
        {step.extra && <p>{text.extra(step.extra.length)}</p>}
        <ol className={css.lines} data-dragging={drag ? true : undefined}>
          {order.map((line, place) => {
            const code = all[line] ?? '';
            const isHeld = drag?.from === place || lifted?.line === line;
            return (
              <li key={line} className={css.lineRow} data-held={isHeld || undefined} style={drag && { transform: `translateY(${shift(place)}px)` }}>
                <button
                  type="button"
                  className={css.lineButton}
                  aria-pressed={lifted?.line === line}
                  // Space and Enter click without a pointer. A mouse or finger drags instead.
                  onClick={(event) => event.detail === 0 && lift(line, place)}
                  onKeyDown={(event) => press(event, line, place)}
                  onBlur={() => setLifted(undefined)}
                  onPointerDown={(event) => grab(event, place)}
                  onPointerMove={pull}
                  onPointerUp={release}
                  onPointerCancel={release}
                >
                  <span className={css.grip}><Icon name="drag" /></span>
                  <span>
                    <code className={css.lineText}>{code}</code>
                    {/* A line that has moved since the check has no mark. */}
                    {checked[place] === line && <div><Result result={marks[place] ? 'right' : 'wrong'}>{marks[place] ? text.right : text.wrong}</Result></div>}
                  </span>
                </button>
                <IconButton icon="up" label={text.up(code.trim())} aria-disabled={place === 0} onClick={() => move(place, place - 1)} />
                <IconButton icon="down" label={text.down(code.trim())} aria-disabled={place === count - 1} onClick={() => move(place, place + 1)} />
              </li>
            );
          })}
        </ol>
        <p role="status">{said || (same && (wrong === 0 ? text.done : text.notYet(wrong)))}</p>
        <div className={css.row}>
          <Button kind="main" onClick={check}>{text.check}</Button>
        </div>
      </div>
    </Panel>
  );
}
