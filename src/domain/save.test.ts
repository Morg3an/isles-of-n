import { afterEach, expect, test, vi } from 'vitest';
import * as z from 'zod/mini';
import { EMPTY_SAVE, finishStep, keepDraft, keepKnown, readDraft, readSave } from './save';

const STEP = 'lighthouse-point/sample/learn';

// A save as version 1 wrote it. Never change it: it tests the upgrade.
const V1 = {
  version: 1,
  updatedAt: '2026-12-22T09:30:00.000Z',
  xp: 40,
  steps: { [STEP]: { doneAt: '2026-12-22T09:30:00.000Z' } },
  reviews: { 'lighthouse-point/sample': { stage: 0, dueOn: '2026-12-23' } },
  drafts: { 'lighthouse-point/sample/explain': '<img src=x onerror=alert(1)>' },
  daysPlayed: ['2026-12-22'],
  settings: {
    look: {
      style: { start: '#0a2a66', end: '#3178C6', angle: 165, blur: 14, glass: 62, corners: 20, panels: 'dark' },
      genny: 'Compiler',
      hover: 'lift',
      calm: false,
    },
    genny: 'on',
  },
};
const GOOD = {
  version: 2,
  updatedAt: V1.updatedAt,
  steps: V1.steps,
  drafts: V1.drafts,
  daysPlayed: V1.daysPlayed,
  reviews: { ...V1.reviews, 'lighthouse-point/halving': { stage: 5 } },
  skipped: ['array-row'],
  best: { 'any-invasion': 1200 },
  bosses: { 'some-boss': { beatenAt: '2026-12-22T09:30:00.000Z' } },
  settings: { ...V1.settings, sound: false, rest: 40 },
};
const { look } = GOOD.settings;
const withSettings = (change: object) => ({ settings: { ...GOOD.settings, ...change } });
const withLook = (change: object) => withSettings({ look: { ...look, ...change } });
const withStyle = (change: object) => withLook({ style: { ...look.style, ...change } });
const read = (change: object) => readSave(JSON.stringify({ ...GOOD, ...change }));

afterEach(() => vi.unstubAllEnvs());

test('reads a good save, and an empty one', () => {
  expect(read({})).toEqual(GOOD);
  expect(readSave(JSON.stringify(EMPTY_SAVE))).toEqual(EMPTY_SAVE);
});

test('a version 1 save opens as version 2, with only its XP number left out', () => {
  expect(readSave(JSON.stringify(V1))).toEqual({
    ...GOOD,
    reviews: V1.reviews,
    skipped: [],
    best: {},
    bosses: {},
    settings: { ...V1.settings, sound: true, rest: 25 },
  });
});

test.each<[string, object]>([
  ['a key from version 2', { skipped: [] }],
  ['a setting from version 2', { settings: { ...V1.settings, sound: true } }],
  ['a review stage from version 2', { reviews: { 'a/b': { stage: 5 } } }],
  ['XP below zero', { xp: -1 }],
])('refuses a version 1 save with %s', (_, change) => {
  expect(readSave(JSON.stringify({ ...V1, ...change }))).toBeUndefined();
});

test.each([10, 60, 'off'])('allows a rest reminder of %s', (rest) => {
  expect(read(withSettings({ rest }))?.settings.rest).toBe(rest);
});

test.each<[string, object]>([
  ['another version', { version: 3 }],
  ['no version', { version: undefined }],
  ['a rest reminder that comes too often', withSettings({ rest: 9 })],
  ['a rest reminder that comes too late', withSettings({ rest: 61 })],
  ['a sound setting that is text', withSettings({ sound: 'on' })],
  ['a best score below zero', { best: { 'any-invasion': -1 } }],
  ['a boss without a date', { bosses: { 'some-boss': {} } }],
  ['a skipped island that is not an id', { skipped: ['<b>'] }],
  ['too many skipped islands', { skipped: Array(101).fill('array-row') }],
  ['a review stage that does not exist', { reviews: { 'a/b': { stage: 6 } } }],
  ['a waiting review without a date', { reviews: { 'a/b': { stage: 4 } } }],
  ['a learned lesson with a date', { reviews: { 'a/b': { stage: 5, dueOn: '2026-12-23' } } }],
  ['an unknown key', { admin: true }],
  ['an unknown key in the settings', withSettings({ admin: true })],
  ['a missing key', { drafts: undefined }],
  ['a colour with more CSS after it', withStyle({ start: '#0a2a66, url(https://x.test/a)' })],
  ['a colour with a line break after it', withStyle({ start: '#0a2a66\n' })],
  ['a see-through colour', withStyle({ end: '#00000000' })],
  ['too little glass', withStyle({ glass: 34 })],
  ['too much blur', withStyle({ blur: 41 })],
  ['corners below zero', withStyle({ corners: -1 })],
  ['an angle that is text', withStyle({ angle: '165' })],
  ['an unknown hover', withLook({ hover: 'explode' })],
  ['unknown Genny colours', withLook({ genny: 'constructor' })],
  ['an XP number, as in version 1', { xp: 0 }],
  ['a step id with two parts', { steps: { 'lighthouse-point/sample': { doneAt: GOOD.updatedAt } } }],
  ['a day that does not exist', { daysPlayed: ['2026-02-30'] }],
  ['too many days', { daysPlayed: Array(10_001).fill('2026-12-22') }],
  ['a draft that is too long', { drafts: { [STEP]: 'x'.repeat(50_001) } }],
  ['too many drafts', { drafts: Object.fromEntries(Array.from({ length: 5_001 }, (_, i) => [`a/b/${i}`, ''])) }],
])('refuses %s', (_, change) => {
  expect(read(change)).toBeUndefined();
});

test.each(['', '{', 'null', '[]', '"text"', JSON.stringify(GOOD).slice(0, -9)])('refuses text that is not a whole save: %s', (text) => {
  expect(readSave(text)).toBeUndefined();
});

test('__proto__ never gets through', () => {
  const text = JSON.stringify(GOOD);
  expect(readSave(text.replace('{', '{"__proto__":{"xp":1},'))).toBeUndefined();
  const save = readSave(text.replace('"steps":{', '"steps":{"__proto__":{"doneAt":"2026-12-22T09:30:00.000Z"},'));
  expect(Object.keys(save?.steps ?? {})).not.toContain('__proto__');
  expect(save?.steps).not.toHaveProperty('doneAt');
});

test('drops skipped islands that do not exist', () => {
  const save = { ...EMPTY_SAVE, skipped: ['array-row', 'no-such-island', 'constructor'] };
  expect(keepKnown(save, []).skipped).toEqual(['array-row']);
});

test('drops progress for lessons and steps that do not exist', () => {
  const save = readSave(JSON.stringify(GOOD)) ?? EMPTY_SAVE;
  expect(keepKnown(save, [STEP])).toEqual({ ...GOOD, reviews: V1.reviews, drafts: {} });
  expect(keepKnown(save, [])).toEqual({ ...GOOD, steps: {}, reviews: {}, drafts: {} });
});

test('finishing a step again keeps its first date and counts the day once', () => {
  const first = finishStep(EMPTY_SAVE, STEP, new Date(2026, 11, 22, 9));
  const again = finishStep(first, STEP, new Date(2026, 11, 22, 10));
  expect(again).toEqual(first);
  expect(finishStep(first, STEP, new Date(2026, 11, 23)).daysPlayed).toEqual(['2026-12-22', '2026-12-23']);
});

test.each([
  ['Africa/Nairobi', '2026-12-22T20:59:00Z', '2026-12-22'],
  ['Africa/Nairobi', '2026-12-22T21:01:00Z', '2026-12-23'],
  ['America/Los_Angeles', '2026-12-23T07:59:00Z', '2026-12-22'],
  ['America/Los_Angeles', '2026-12-23T08:01:00Z', '2026-12-23'],
])('in %s at %s, the day played is %s', (zone, now, day) => {
  vi.stubEnv('TZ', zone);
  expect(finishStep(EMPTY_SAVE, STEP, new Date(now)).daysPlayed).toEqual([day]);
});

test('keeps the latest draft of a step, beside the others', () => {
  const save = keepDraft(keepDraft(keepDraft(EMPTY_SAVE, 'a/b/one', 'first'), 'a/b/two', 'other'), 'a/b/one', 'second');
  expect(save.drafts).toEqual({ 'a/b/one': 'second', 'a/b/two': 'other' });
  expect(readSave(JSON.stringify({ ...save, updatedAt: '2026-12-22T10:00:00Z' }))?.drafts).toEqual(save.drafts);
});

test.each(['', '{', '[1', '["a"]', '{"0":1}', 'null'])('a draft that does not fit the step is no draft: %s', (draft) => {
  expect(readDraft(keepDraft(EMPTY_SAVE, STEP, draft), STEP, z.array(z.number()))).toBeUndefined();
});

test('reads back a draft that fits', () => {
  expect(readDraft(keepDraft(EMPTY_SAVE, STEP, '[1,2]'), STEP, z.array(z.number()))).toEqual([1, 2]);
  expect(readDraft(EMPTY_SAVE, STEP, z.array(z.number()))).toBeUndefined();
});
