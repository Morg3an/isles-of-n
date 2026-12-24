import { beforeEach, expect, test, vi } from 'vitest';
import { EMPTY_SAVE, finishStep, readSave } from '@/domain/save';

const [KEY, BACKUP, DAMAGED] = ['isles-of-n', 'isles-of-n-backup', 'isles-of-n-damaged'];
const [ONE, TWO] = ['a/b/one', 'a/b/two'];
const finish = (step: string) => (save: typeof EMPTY_SAVE) => finishStep(save, step, new Date());

let stored: Map<string, string>;
/** Throws for these keys, as a full storage does. */
let full: string[];

/** The store as a new page would have it. */
async function open() {
  vi.resetModules();
  return import('./store');
}

const saved = () => readSave(stored.get(KEY) ?? '');

beforeEach(() => {
  vi.unstubAllGlobals();
  stored = new Map();
  full = [];
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem(key: string, text: string) {
      if (full.includes(key)) throw new DOMException('full', 'QuotaExceededError');
      stored.set(key, text);
    },
  });
});

test('progress survives a reload', async () => {
  (await open()).updateSave(finish(ONE));
  const { save, kept } = (await open()).current();
  expect(Object.keys(save.steps)).toEqual([ONE]);
  expect(kept).toBe(true);
});

test('a version 1 save opens from the browser and from a file, and is stored as version 2', async () => {
  const { sound, rest, ...settings } = EMPTY_SAVE.settings;
  const { skipped, best, bosses, ...common } = finish(ONE)(EMPTY_SAVE);
  const old = JSON.stringify({ ...common, version: 1, xp: 0, settings });
  stored.set(KEY, old);
  const { current, updateSave, openFile } = await open();
  const upgraded = { ...common, skipped, best, bosses, settings: { ...settings, sound, rest } };
  expect(current()).toEqual({ save: upgraded, kept: true, damaged: false });
  expect(await openFile(new File([old], 'a.json'), [ONE])).toEqual(upgraded);
  updateSave(finish(TWO));
  expect(JSON.parse(stored.get(KEY) ?? '')).toMatchObject({ version: 2, steps: { [ONE]: common.steps[ONE], [TWO]: {} } });
  expect(stored.has(DAMAGED)).toBe(false);
});

test('keeps what another tab saved in the meantime', async () => {
  const here = await open();
  here.current();
  (await open()).updateSave(finish(ONE));
  here.updateSave(finish(TWO));
  expect(Object.keys(saved()?.steps ?? {}).sort()).toEqual([ONE, TWO]);
});

test('with storage blocked, the game plays on and says so', async () => {
  vi.stubGlobal('localStorage', undefined);
  const { current, updateSave, replaceSave } = await open();
  expect(current()).toEqual({ save: EMPTY_SAVE, kept: false, damaged: false });
  updateSave(finish(ONE));
  updateSave(finish(TWO));
  expect(Object.keys(current().save.steps).sort()).toEqual([ONE, TWO]);
  expect(replaceSave(EMPTY_SAVE)).toBe(false);
});

test('with storage full, nothing is lost, and saving works again once there is room', async () => {
  const { current, updateSave } = await open();
  full = [KEY];
  updateSave(finish(ONE));
  expect(current().kept).toBe(false);
  full = [];
  updateSave(finish(TWO));
  expect(current().kept).toBe(true);
  expect(Object.keys(saved()?.steps ?? {}).sort()).toEqual([ONE, TWO]);
});

test('an unreadable save is reported, and its copy outlives both playing on and an import', async () => {
  stored.set(KEY, '{"version":1,');
  const { current, updateSave, replaceSave } = await open();
  expect(current()).toEqual({ save: EMPTY_SAVE, kept: true, damaged: true });
  expect(stored.has(DAMAGED)).toBe(false);
  updateSave(finish(ONE));
  expect(stored.get(DAMAGED)).toBe('{"version":1,');
  expect(current().damaged).toBe(true);
  const before = stored.get(KEY);
  expect(replaceSave(finish(TWO)(EMPTY_SAVE))).toBe(true);
  expect(current().damaged).toBe(false);
  expect(stored.get(DAMAGED)).toBe('{"version":1,');
  expect(stored.get(BACKUP)).toBe(before);
});

test('the damaged notice stays while playing on, and goes once another tab has replaced the save', async () => {
  let hear: (event: { key: string | null }) => void = () => {};
  vi.stubGlobal('window', globalThis);
  vi.stubGlobal('addEventListener', (_type: string, listener: typeof hear) => (hear = listener));
  stored.set(KEY, 'broken');
  const { current, updateSave } = await open();
  updateSave(finish(ONE));
  updateSave(finish(TWO));
  expect(current().damaged).toBe(true);
  stored.set(KEY, JSON.stringify(finish(ONE)(EMPTY_SAVE)));
  hear({ key: KEY });
  expect(Object.keys(current().save.steps)).toEqual([ONE]);
  expect(current().damaged).toBe(false);
  stored.set(KEY, 'broken');
  hear({ key: KEY });
  expect(current().damaged).toBe(true);
  stored.clear();
  hear({ key: null });
  expect(current().damaged).toBe(false);
});

test('importing straight over an unreadable save copies it too', async () => {
  stored.set(KEY, 'broken');
  const { replaceSave } = await open();
  expect(replaceSave(EMPTY_SAVE)).toBe(true);
  expect(stored.get(DAMAGED)).toBe('broken');
  expect(stored.has(BACKUP)).toBe(false);
});

test('an unreadable save that cannot be copied is left alone', async () => {
  stored.set(KEY, 'broken');
  full = [DAMAGED];
  const { current, updateSave } = await open();
  updateSave(finish(ONE));
  expect(stored.get(KEY)).toBe('broken');
  expect(current().kept).toBe(false);
});

test('never writes a save that it could not read back', async () => {
  const { current, updateSave } = await open();
  updateSave(finish(ONE));
  updateSave((save) => ({ ...save, drafts: { [ONE]: 'x'.repeat(50_001) } }));
  expect(current().kept).toBe(false);
  // Each draft is allowed, but the file would be too big to import.
  updateSave((save) => ({ ...save, drafts: Object.fromEntries(Array.from({ length: 21 }, (_, i) => [`a/b/${i}`, 'x'.repeat(50_000)])) }));
  expect(current().kept).toBe(false);
  expect(Object.keys(saved()?.steps ?? {})).toEqual([ONE]);
});

test('importing keeps a copy of the save it replaces', async () => {
  const { current, updateSave, replaceSave } = await open();
  updateSave(finish(ONE));
  const before = stored.get(KEY);
  const next = finish(TWO)(EMPTY_SAVE);
  full = [BACKUP];
  expect(replaceSave(next)).toBe(false);
  expect(stored.get(KEY)).toBe(before);
  full = [];
  expect(replaceSave(next)).toBe(true);
  expect(stored.get(BACKUP)).toBe(before);
  expect(saved()).toEqual(next);
  expect(current().save).toEqual(next);
});

test('opens a save file, and refuses one over 1 MB without reading it', async () => {
  const { openFile } = await open();
  const save = finish(ONE)(EMPTY_SAVE);
  expect(await openFile(new File([JSON.stringify(save)], 'a.json'), [ONE])).toEqual(save);
  expect(await openFile(new File([JSON.stringify(save)], 'a.json'), [])).toEqual({ ...save, steps: {} });
  expect(await openFile(new File(['hello'], 'a.json'), [])).toBe('unreadable');
  const big = new File([' '.repeat(1_000_001)], 'a.json');
  const text = vi.spyOn(big, 'text');
  expect(await openFile(big, [])).toBe('tooBig');
  expect(text).not.toHaveBeenCalled();
  const gone = new File([], 'a.json');
  vi.spyOn(gone, 'text').mockRejectedValue(new DOMException('gone', 'NotReadableError'));
  expect(await openFile(gone, [])).toBe('unreadable');
});
