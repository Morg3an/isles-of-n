import * as z from 'zod/mini';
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

const saveV1 = z.strictObject({
  version: z.literal(1),
  updatedAt: z.iso.datetime(),
  xp: z.int().check(z.minimum(0)),
  steps: byId(3, z.strictObject({ doneAt: z.iso.datetime() })),
  reviews: byId(2, z.strictObject({ stage: z.literal([0, 1, 2, 3, 4]), dueOn: z.iso.date() })),
  drafts: byId(3, z.string().check(z.maxLength(50_000))),
  daysPlayed: z.array(z.iso.date()).check(z.maxLength(10_000)),
  settings: z.strictObject({ look, genny: z.enum(GENNY_SETTINGS) }),
});

export type SaveV1 = z.infer<typeof saveV1>;

export const EMPTY_SAVE: SaveV1 = {
  version: 1,
  updatedAt: '1970-01-01T00:00:00Z',
  xp: 0,
  steps: {},
  reviews: {},
  drafts: {},
  daysPlayed: [],
  settings: { look: DEFAULT_LOOK, genny: 'on' },
};

/** Undefined if anything at all is wrong. */
function read<Value>(text: string, shape: z.ZodMiniType<Value>): Value | undefined {
  try {
    return shape.safeParse(JSON.parse(text)).data;
  } catch {
    return undefined;
  }
}

/** Checks everything, because the text can come from anywhere. */
export const readSave = (text: string) => read(text, saveV1);

/** The work on a step so far. It can come from an imported file, so each step checks its own. */
export const readDraft = <Value>(save: SaveV1, step: string, shape: z.ZodMiniType<Value>) => read(save.drafts[step] ?? '', shape);

export const keepDraft = (save: SaveV1, step: string, draft: string): SaveV1 => ({ ...save, drafts: { ...save.drafts, [step]: draft } });

/** Leaves out progress for steps that do not exist. */
export function keepKnown(save: SaveV1, stepIds: readonly string[]): SaveV1 {
  const steps = new Set(stepIds);
  const lessons = new Set(stepIds.map((step) => step.slice(0, step.lastIndexOf('/'))));
  const only = <V>(record: Record<string, V>, known: Set<string>) => Object.fromEntries(Object.entries(record).filter(([key]) => known.has(key)));
  return { ...save, steps: only(save.steps, steps), drafts: only(save.drafts, steps), reviews: only(save.reviews, lessons) };
}

/** The player's own date. `toISOString` would give the one in London. */
const localDay = (now: Date) => [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-');

export function finishStep(save: SaveV1, step: string, now: Date): SaveV1 {
  return {
    ...save,
    // The first time counts, so an older entry wins.
    steps: { [step]: { doneAt: now.toISOString() }, ...save.steps },
    daysPlayed: [...new Set([...save.daysPlayed, localDay(now)])],
  };
}
