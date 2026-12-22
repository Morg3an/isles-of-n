import { globSync } from 'node:fs';
import { ESLint } from 'eslint';
import { beforeAll, expect, test } from 'vitest';

const eslint = new ESLint();

async function rulesBroken(filePath: string, code: string) {
  const [result] = await eslint.lintText(code, { filePath });
  return result?.messages.map((message) => message.ruleId);
}

// The first run loads every plugin, which can take several seconds.
beforeAll(async () => {
  await eslint.calculateConfigForFile('src/app/page.tsx');
}, 60_000);

test.each([
  ['src/runner/host.ts', "import 'react';"],
  ['src/runner/host.ts', "import '../../content/types';"],
  ['src/runner/host.ts', "import '@/detect/detect';"],
  ['src/detect/worker.ts', "void import('../runner/host');"],
  ['src/detect/worker.ts', 'void import(`../runner/host`);'],
  ['src/detect/watch.ts', "new Worker(new URL('../runner/worker.ts', import.meta.url));"],
  ['src/detect/worker.ts', "import '@/ui/button';"],
  ['src/runner/host.ts', "import '@/ui/button';"],
  ['src/runner/host.ts', "export type T = import('react').ReactNode;"],
  ['src/domain/xp.ts', "export * from '@/ui/button';"],
  ['src/ui/button.tsx', "import '@/features/map';"],
  ['src/features/map/card.tsx', "import '../genny/faces';"],
  ['src/features/map/card.tsx', "import '@/features/genny/faces';"],
  ['src/features/map/card.tsx', "import '@/app/page';"],
  ['content/en/islands.ts', "import '../../src/domain/xp';"],
  ['content/en/islands.ts', "import 'react';"],
])('%s may not contain %s', async (file, code) => {
  expect(await rulesBroken(file, code)).toEqual(['isles/import-boundaries']);
});

test.each([
  ['src/app/page.tsx', "import '@/features/map';"],
  ['src/features/map/card.tsx', "import './deep/inside';"],
  ['src/features/map/deep/card.tsx', "import '@/features/genny';"],
  ['src/domain/unlock.ts', "import '../../content/types';"],
  ['content/en/lighthouse-point/island.ts', "import './halving.lesson';"],
])('%s may contain %s', async (file, code) => {
  expect(await rulesBroken(file, code)).toEqual([]);
});

test.each([
  ['export const x: any = 1;', '@typescript-eslint/no-explicit-any'],
  ['// @ts-ignore\nexport const x = 1;', '@typescript-eslint/ban-ts-comment'],
  ['export const f = (x?: string) => x!;', '@typescript-eslint/no-non-null-assertion'],
  ["document.body.innerHTML = '';", 'no-restricted-syntax'],
  ["export const x = <p dangerouslySetInnerHTML={{ __html: '' }} />;", 'no-restricted-syntax'],
  ["document.body['innerHTML'] = '';", 'no-restricted-syntax'],
  ["export const x = { 'dangerouslySetInnerHTML': { __html: '' } };", 'no-restricted-syntax'],
  ["document.write('');", 'no-restricted-syntax'],
  ["document.writeln('');", 'no-restricted-syntax'],
  ["window.document.write('');", 'no-restricted-syntax'],
  ["document.body.setHTMLUnsafe('');", 'no-restricted-syntax'],
  ["document.createRange().createContextualFragment('');", 'no-restricted-syntax'],
  ["export const x = <iframe title='x' srcDoc='' />;", 'no-restricted-syntax'],
  ['export const x = <p>Hello</p>;', 'react/jsx-no-literals'],
  ["export const x = <p>{'Hello'}</p>;", 'react/jsx-no-literals'],
  ["export const x = (open: boolean) => <p>{open ? 'Yes' : 'No'}</p>;", 'no-restricted-syntax'],
  ["export const x = (open: boolean) => <p>{open && 'Yes'}</p>;", 'no-restricted-syntax'],
  ["export const x = <button aria-label='Close' />;", 'no-restricted-syntax'],
  ["export const x = (open: boolean) => <button aria-label={open ? `Close` : ''} />;", 'no-restricted-syntax'],
  ["eval('1');", 'no-eval'],
  ["setTimeout('1', 1);", 'no-implied-eval'],
  ["export const f = new Function('1');", 'no-new-func'],
  // Comments cannot switch a rule off.
  ['// eslint-disable-next-line\nexport const x: any = 1;', '@typescript-eslint/no-explicit-any'],
])('%s is refused', async (code, rule) => {
  expect(await rulesBroken('src/ui/sample.tsx', code)).toContain(rule);
});

test.each([
  "export const x = <svg><image aria-label='' /></svg>;",
  "import { messages } from '../../messages/en'; export const x = <p title={messages['site'].name} />;",
  "export const x = (open: boolean) => <p>{open && <b className='big' />}</p>;",
])('%s is allowed: it holds no text', async (code) => {
  expect(await rulesBroken('src/ui/sample.tsx', code)).toEqual([]);
});

test.each(['src/ui/old.js', 'src/ui/old.jsx', 'old.mjs', 'old.cjs'])('%s is refused: source is TypeScript', async (file) => {
  expect(await rulesBroken(file, '')).toContain('no-restricted-syntax');
});

test('styles live in .css.ts files only', () => {
  expect(globSync('{src,content,messages}/**/*.{css,scss}')).toEqual([]);
});

test.each(["localStorage.getItem('x');", 'void window.name;', 'void document.title;'])('domain may not use the browser: %s', async (code) => {
  expect(await rulesBroken('src/domain/save.ts', code)).toEqual(['no-restricted-globals']);
});
