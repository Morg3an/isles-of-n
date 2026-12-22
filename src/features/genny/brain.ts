import { messages } from '../../../messages/en';

export const MOODS = ['happy', 'excited', 'proud', 'love', 'curious', 'thinking', 'smug', 'worried', 'sad', 'shocked', 'angry', 'dizzy', 'sleepy'] as const;
export type Mood = (typeof MOODS)[number];

/** Most important first: when two happen together, the higher one wins. */
const EVENTS = [
  ['run:timed-out', 'dizzy'],
  ['run:syntax-error', 'worried'],
  ['run:some-failed', 'sad'],
  ['run:all-passed', 'excited'],
  ['boss:won', 'love'],
  ['answer:wrong', 'sad'],
  ['island:locked', 'thinking'],
  ['detect:any', 'shocked'],
  ['detect:while-true', 'worried'],
  ['detect:sort-no-comparator', 'smug'],
  ['detect:nested-loop', 'thinking'],
] as const satisfies readonly (readonly [keyof typeof messages.genny.events, Mood])[];
export type GennyEvent = (typeof EVENTS)[number][0];

/** What the screen shows of her. `ears` is how she sulks. */
export interface View {
  mood: Mood;
  pose: 'up' | 'peek' | 'ears' | 'hidden';
  text: string;
  menu: boolean;
}

const TOGETHER = 1000;
const POKE_GAP = 1600;
const SULK = 6000;
/** How long she takes to slide out of sight before she turns up somewhere else. */
const SLIDE = 380;

const lines = messages.genny;

interface Body {
  show: (view: View) => void;
  /** Puts her in another place. Called while she is out of sight. */
  move: (to: 'another' | 'nearest') => void;
  /** False while moving would get in the player's way. */
  mayRoam: () => boolean;
  random?: () => number;
}

/** Decides what Genny feels, says and does. Knows nothing about the page. */
export function createBrain({ show, move, mayRoam, random = Math.random }: Body) {
  let view: View = { mood: 'happy', pose: 'up', text: '', menu: false };
  let pokes = 0;
  let lastPoke = -Infinity;
  let sulking = false;
  let last = { rank: 0, at: -Infinity };
  const lastLine = new Map<string, unknown>();
  const timers = new Map<string, ReturnType<typeof setTimeout>>();

  const cancel = (name: string) => clearTimeout(timers.get(name));
  const after = (ms: number, name: 'hush' | 'hop' | 'roam' | 'sulk', run: () => void) => {
    cancel(name);
    timers.set(name, setTimeout(run, ms));
  };
  const set = (change: Partial<View>) => show((view = { ...view, ...change }));

  /** One of the lines, but never the one used last time. */
  function pick<Line>(key: string, all: readonly Line[]): Line | undefined {
    const fresh = all.length > 1 ? all.filter((line) => line !== lastLine.get(key)) : all;
    const line = fresh[Math.floor(random() * fresh.length)];
    lastLine.set(key, line);
    return line;
  }

  const hush = () => set({ text: '', menu: false, mood: sulking ? 'angry' : 'happy' });

  function say(mood: Mood, text: string, menu = false) {
    if (!sulking) cancel('hop');
    set({ mood, text, menu, ...(!sulking && { pose: 'up' }) });
    // The menu waits for the player. Other lines stay long enough to read.
    if (menu) cancel('hush');
    else after(Math.max(4000, text.length * 80), 'hush', hush);
  }

  function hop(to: 'another' | 'nearest', pose: View['pose']) {
    set({ pose: 'hidden' });
    after(SLIDE, 'hop', () => {
      move(to);
      set({ pose });
    });
  }

  function roam() {
    after(7000 + random() * 5000, 'roam', () => {
      if (!view.text && !sulking && (view.pose === 'hidden' || mayRoam())) hop('another', random() < 0.5 ? 'peek' : 'up');
      roam();
    });
  }

  function sulk() {
    say('angry', lines.sulk);
    sulking = true;
    pokes = 0;
    after(1200, 'sulk', () => {
      hop('nearest', 'ears');
      after(SULK - 1200, 'sulk', () => {
        set({ pose: 'peek' });
        after(1000, 'sulk', () => {
          sulking = false;
          say('smug', lines.forgiven);
        });
      });
    });
  }

  return {
    start() {
      set({});
      roam();
    },
    stop: () => timers.forEach((timer) => clearTimeout(timer)),
    menuOpen: () => view.menu,
    hush,
    hide() {
      hush();
      set({ pose: 'hidden' });
      roam();
    },
    /** `count` fills in lines such as "2 still red". */
    react(event: GennyEvent, count = 0) {
      const rank = EVENTS.findIndex(([name]) => name === event);
      const now = Date.now();
      if (sulking || view.menu || (now - last.at < TOGETHER && rank > last.rank)) return;
      last = { rank, at: now };
      const line = pick<string | ((count: number) => string)>(event, lines.events[event]);
      const mood = EVENTS[rank]?.[1];
      if (line && mood) say(mood, typeof line === 'string' ? line : line(count));
    },
    hint: (text: string) => say('thinking', text),
    poke() {
      if (sulking) {
        // While she is on her way there or back, a poke does nothing.
        if (view.pose === 'ears') say('angry', lines.notHere);
        return;
      }
      const now = Date.now();
      pokes = now - lastPoke <= POKE_GAP ? pokes + 1 : 1;
      lastPoke = now;
      if (pokes >= 7) sulk();
      else if (pokes >= 5) say('angry', pick('angry', lines.angry) ?? '');
      else if (pokes >= 3) say('worried', lines.tickles);
      else say('curious', lines.hello, true);
    },
  };
}

export type Brain = ReturnType<typeof createBrain>;
