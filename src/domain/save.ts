import * as z from 'zod/mini';
import { NEEDS } from './progress';
import { DEFAULT_LOOK, GENNY_PALETTES, GENNY_SETTINGS, HOVERS, PALETTES, type Look } from './style';

/** Imported files are refused above this, so the game never writes a bigger save either. */
export const MAX_SAVE_BYTES = 1_000_000;

const ID = '[a-z0-9]+(?:-[a-z0-9]+)*';
const id = (parts: number) => z.string().check(z.regex(new RegExp(`^${ID}(?:/${ID}){${parts - 1}}$`)), z.maxLength(200));
const range = (from: number, to: number) => z.number().check(z.minimum(from), z.maximum(to));
// It goes into CSS, so nothing may come before or after it.
const colour = z.string().check(z.regex(/^#[0-9a-f]{6}$/i));
const keysOf = <K extends string>(record: Record<K, unknown>) => Object.keys(record) as K[];

/** Progress by island, lesson and perhaps step, such as "lighthouse-point/halving/fix". */
const byId = <V extends z.ZodMiniType>(parts: number, value: V) =>
  z.record(id(parts), value).check(z.refine((record) => Object.keys(record).length <= 5_000));

const look = z.strictObject({
  // The limits are the sliders' in docs/design-system.md.
  style: z.strictObject({
    start: colour,
    end: colour,
    angle: range(0, 360),
    blur: range(0, 40),
    glass: range(35, 100),
    corners: range(0, 36),
    panels: z.enum(keysOf(PALETTES)),
  }),
  genny: z.enum(keysOf(GENNY_PALETTES)),
  hover: z.enum(HOVERS),
  calm: z.boolean(),
}) satisfies z.ZodMiniType<Look>;

const waiting = z.strictObject({ stage: z.literal([0, 1, 2, 3, 4]), dueOn: z.iso.date() });
const settings = { look, genny: z.enum(GENNY_SETTINGS) };

/** The same in both versions. */
const shared = {
  updatedAt: z.iso.datetime(),
  steps: byId(3, z.strictObject({ doneAt: z.iso.datetime() })),
  drafts: byId(3, z.string().check(z.maxLength(50_000))),
  daysPlayed: z.array(z.iso.date()).check(z.maxLength(10_000)),
};

// What version 1 wrote. Only for opening old saves.
const saveV1 = z.strictObject({
  version: z.literal(1),
  ...shared,
  xp: z.int().check(z.minimum(0)),
  reviews: byId(2, waiting),
  settings: z.strictObject(settings),
});

const saveV2 = z.strictObject({
  version: z.literal(2),
  ...shared,
  // Stage 5 is learned: the lesson never comes back, so it has no date.
  reviews: byId(2, z.union([waiting, z.strictObject({ stage: z.literal(5) })])),
  skipped: z.array(id(1)).check(z.maxLength(100)),
  best: byId(1, z.int().check(z.minimum(0))),
  bosses: byId(1, z.strictObject({ beatenAt: z.iso.datetime() })),
  settings: z.strictObject({ ...settings, sound: z.boolean(), rest: z.union([z.literal('off'), z.int().check(z.minimum(10), z.maximum(60))]) }),
});

export type Save = z.infer<typeof saveV2>;

export const EMPTY_SAVE: Save = {
  version: 2,
  updatedAt: '1970-01-01T00:00:00Z',
  steps: {},
  reviews: {},
  drafts: {},
  daysPlayed: [],
  skipped: [],
  best: {},
  bosses: {},
  settings: { look: DEFAULT_LOOK, genny: 'on', sound: true, rest: 25 },
};

/** What version 1 did not have starts as it does for a new player. Its XP was always 0, and is left out. */
const upgrade = ({ updatedAt, steps, reviews, drafts, daysPlayed, settings: old }: z.infer<typeof saveV1>): Save => ({
  ...EMPTY_SAVE,
  updatedAt,
  steps,
  reviews,
  drafts,
  daysPlayed,
  settings: { ...EMPTY_SAVE.settings, ...old },
});

/** Undefined if anything at all is wrong. */
function read<Value>(text: string, shape: z.ZodMiniType<Value>): Value | undefined {
  try {
    return shape.safeParse(JSON.parse(text)).data;
  } catch {
    return undefined;
  }
}

/** Checks everything, because the text can come from anywhere. A save from version 1 is upgraded. */
export function readSave(text: string): Save | undefined {
  const save = read(text, z.discriminatedUnion('version', [saveV1, saveV2]));
  return save?.version === 1 ? upgrade(save) : save;
}

/** The work on a step so far. It can come from an imported file, so each step checks its own. */
export const readDraft = <Value>(save: Save, step: string, shape: z.ZodMiniType<Value>) => read(save.drafts[step] ?? '', shape);

export const keepDraft = (save: Save, step: string, draft: string): Save => ({ ...save, drafts: { ...save.drafts, [step]: draft } });

/** Leaves out progress for steps and islands that do not exist. */
export function keepKnown(save: Save, stepIds: readonly string[]): Save {
  const steps = new Set(stepIds);
  const lessons = new Set(stepIds.map((step) => step.slice(0, step.lastIndexOf('/'))));
  const only = <V>(record: Record<string, V>, known: Set<string>) => Object.fromEntries(Object.entries(record).filter(([key]) => known.has(key)));
  return {
    ...save,
    steps: only(save.steps, steps),
    drafts: only(save.drafts, steps),
    reviews: only(save.reviews, lessons),
    skipped: save.skipped.filter((island) => Object.hasOwn(NEEDS, island)),
  };
}

/** The player's own date. `toISOString` would give the one in London. */
const localDay = (now: Date) => [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-');

export function finishStep(save: Save, step: string, now: Date): Save {
  return {
    ...save,
    // The first time counts, so an older entry wins.
    steps: { [step]: { doneAt: now.toISOString() }, ...save.steps },
    daysPlayed: [...new Set([...save.daysPlayed, localDay(now)])],
  };
}
