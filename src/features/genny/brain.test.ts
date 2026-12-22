import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { messages } from '../../../messages/en';
import { createBrain, MOODS, type View } from './brain';

const lines = messages.genny;

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

function setup(random = () => 0, mayRoam = () => true) {
  const views: View[] = [];
  const move = vi.fn<(to: 'another' | 'nearest') => void>();
  const brain = createBrain({ show: (view) => void views.push(view), move, mayRoam, random });
  const now = () => {
    const view = views.at(-1);
    if (!view) throw new Error('nothing shown yet');
    return view;
  };
  const poke = (times: number, gap = 200) => {
    for (let i = 0; i < times; i++) {
      vi.advanceTimersByTime(gap);
      brain.poke();
    }
  };
  return { brain, move, now, poke, views };
}

const everyLine = (value: unknown): string[] => {
  if (typeof value === 'string') return [value];
  // The two forms of a line with a number in it.
  if (typeof value === 'function') return [1, 2].map((count) => String(value(count)));
  return typeof value === 'object' && value ? Object.values(value).flatMap(everyLine) : [];
};

test('no two lines are the same, and every mood has its own', () => {
  const all = everyLine(lines);
  expect(new Set(all).size).toBe(all.length);
  expect(Object.keys(lines.gallery)).toEqual([...MOODS]);
});

test('a reaction has a mood and a line, then she goes back to her usual face', () => {
  const { brain, now } = setup();
  brain.react('run:all-passed');
  expect(now()).toMatchObject({ mood: 'excited', text: 'ALL GREEN!', pose: 'up' });
  vi.advanceTimersByTime(6000);
  expect(now()).toMatchObject({ mood: 'happy', text: '' });
});

test('a count appears in the line', () => {
  const { brain, now } = setup();
  brain.react('run:some-failed', 1);
  expect(now().text).toBe('One still red. We’re close.');
  vi.advanceTimersByTime(6000);
  const second = setup();
  second.brain.react('run:some-failed', 2);
  expect(second.now().text).toBe('2 still red. We’re close.');
});

test.each([0, 0.5, 0.99])('the same line never comes twice running (random %s)', (value) => {
  const { brain, now } = setup(() => value);
  let last = '';
  for (let i = 0; i < 6; i++) {
    brain.react('detect:any');
    expect(now().text).not.toBe(last);
    last = now().text;
    vi.advanceTimersByTime(6000);
  }
});

test('of two events at once, the more important one wins, in either order', () => {
  const first = setup();
  first.brain.react('detect:any');
  first.brain.react('run:timed-out');
  expect(first.now().mood).toBe('dizzy');

  const second = setup();
  second.brain.react('run:timed-out');
  second.brain.react('detect:any');
  expect(second.now().mood).toBe('dizzy');
  vi.advanceTimersByTime(1500);
  second.brain.react('detect:any');
  expect(second.now().mood).toBe('shocked');
});

test('one or two pokes open the menu, which stays open until it is closed', () => {
  const { brain, now, poke } = setup();
  poke(2);
  expect(now()).toMatchObject({ menu: true, text: lines.hello });
  vi.advanceTimersByTime(60_000);
  brain.react('detect:any');
  expect(now().menu).toBe(true);
  brain.hush();
  expect(now()).toMatchObject({ menu: false, text: '' });
});

test('more pokes make her worried, then angry, but slow ones start again', () => {
  const { now, poke } = setup();
  poke(3);
  expect(now()).toMatchObject({ mood: 'worried', text: lines.tickles, menu: false });
  poke(2);
  expect(now().mood).toBe('angry');
  poke(1, 1601);
  expect(now().menu).toBe(true);
});

test('the seventh poke makes her sulk behind the nearest panel for six seconds', () => {
  const { brain, move, now, poke } = setup();
  poke(7);
  expect(now()).toMatchObject({ mood: 'angry', text: lines.sulk, pose: 'up' });
  vi.advanceTimersByTime(2500);
  expect(move.mock.calls).toEqual([['nearest']]);
  expect(now().pose).toBe('ears');

  // Poking her ears changes nothing about when she comes back.
  brain.poke();
  expect(now()).toMatchObject({ text: lines.notHere, pose: 'ears' });
  brain.react('run:all-passed');
  expect(now().text).toBe(lines.notHere);

  vi.advanceTimersByTime(3500);
  expect(now().pose).toBe('peek');
  vi.advanceTimersByTime(1000);
  expect(now()).toMatchObject({ mood: 'smug', text: lines.forgiven, pose: 'up' });
  vi.advanceTimersByTime(6000);
  poke(1);
  expect(now().menu).toBe(true);
});

test.each([100, 1300, 3000])('a hint works %s ms into a sulk, without ending it', (wait) => {
  const { brain, move, now, poke } = setup();
  poke(7);
  vi.advanceTimersByTime(wait);
  brain.hint('Look at the middle.');
  expect(now()).toMatchObject({ text: 'Look at the middle.', mood: 'thinking' });
  vi.advanceTimersByTime(2600);
  expect(now().pose).toBe('ears');
  expect(move).toHaveBeenCalledWith('nearest');
});

test('when nothing happens she moves every 7 to 12 seconds, and sometimes shows only her eyes', () => {
  const early = setup(() => 0);
  early.brain.start();
  vi.advanceTimersByTime(7000);
  expect(early.now().pose).toBe('hidden');
  vi.advanceTimersByTime(500);
  expect(early.move).toHaveBeenCalledWith('another');
  expect(early.now().pose).toBe('peek');

  const late = setup(() => 0.99);
  late.brain.start();
  vi.advanceTimersByTime(11_000);
  expect(late.move).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1500);
  expect(late.move).toHaveBeenCalledOnce();
  expect(late.now().pose).toBe('up');
});

test('sent away, she stays out of sight until her next move, unless she has something to say', () => {
  // The keyboard is still on her button, which must not keep her away.
  const { brain, move, now, poke } = setup(() => 0, () => false);
  poke(1);
  brain.hide();
  vi.advanceTimersByTime(6900);
  expect(now()).toMatchObject({ pose: 'hidden', menu: false, text: '' });
  expect(move).not.toHaveBeenCalled();
  vi.advanceTimersByTime(600);
  expect(now().pose).toBe('peek');

  brain.hide();
  brain.react('run:all-passed');
  expect(now().pose).toBe('up');
});

test('she does not move while she is talking, and an event stops a move', () => {
  const { brain, move, now } = setup();
  brain.start();
  vi.advanceTimersByTime(7100);
  brain.react('run:all-passed');
  vi.advanceTimersByTime(1000);
  expect(move).not.toHaveBeenCalled();
  expect(now().pose).toBe('up');
});

test('after stop, nothing happens any more', () => {
  const { brain, poke, views } = setup();
  brain.start();
  poke(7);
  brain.stop();
  const before = views.length;
  vi.advanceTimersByTime(60_000);
  expect(views).toHaveLength(before);
});
