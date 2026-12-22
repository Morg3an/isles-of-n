import { expect, test } from 'vitest';
import { detect } from './detect';

const loops = (body: string) => `function f(xs: number[], n: number) { ${body} }`;

test.each([
  ['any', 'function f(nums: any) {}'],
  ['any', 'let xs: any[] = [];'],
  ['any', 'let xs: Array<any> = [];'],
  ['any', 'const n = value as any;'],
  ['any', 'interface Box { any: any }'],
  ['any', 'function f(nums: any) { while ('],
  ['sort-no-comparator', 'nums.sort();'],
  ['sort-no-comparator', '[...nums].sort(/* smallest first */)[0];'],
  ['sort-no-comparator', 'box?.nums.sort();'],
  ['while-true', loops('while (true) {}')],
  ['while-true', loops('while (true) n++;')],
  ['while-true', loops('while (true) { for (const x of xs) { break; } }')],
  ['while-true', loops('while (true) { switch (n) { case 1: break; } }')],
  ['while-true', loops('while (true) { xs.map((x) => { return x; }); }')],
  ['while-true', loops('while (true) { const o = { go() { return 1; } }; }')],
  ['while-true', loops('while (true) { if (n) { continue; break; } }')],
  ['while-true', loops('here: while (true) { continue here; }')],
  ['while-true', loops('while (true) { here: { break here; } }')],
  ['while-true', loops('while (true) { while (true) { break; } }')],
  ['nested-loop', loops('for (const x of xs) { for (const y of xs) {} }')],
  ['nested-loop', loops('for (let i = 0; i < n; i++) while (n > 1) n--;')],
  ['nested-loop', loops('do { n--; here: for (const x in xs) {} } while (n)')],
])('finds %s in: %s', (name, code) => {
  expect(detect(code)).toContain(name);
});

test.each([
  ['a comment', '// any while (true) nums.sort()'],
  ['a string', 'const s = "any while (true) {} nums.sort()";'],
  ['a template', 'const s = `any while (true) {}`;'],
  ['part of a name', 'let company: Company; let many: Many;'],
  ['a variable called any', 'const any = 1; const o = { any: any }; o.any;'],
  ['unknown', 'function f(nums: unknown) {}'],
  ['a compare function', 'nums.sort((a, b) => a - b);'],
  ['a function called sort', 'sort();'],
  ['a call that is still being typed', 'nums.sort('],
  ['a loop that ends', loops('while (n > 0) n--;')],
  ['break', loops('while (true) { if (n > 3) break; n++; }')],
  ['break after else', loops('while (true) { if (n > 3) continue; else break; }')],
  ['break after a case with continue', loops('here: while (true) { switch (n) { case 1: continue; case 2: break here; } }')],
  ['return', loops('while (true) { if (n > 3) return n; n++; }')],
  ['throw', loops('while (true) { throw new Error("no"); }')],
  ['yield', 'function* ids(n: number) { while (true) { yield n++; } }'],
  ['a labelled break in a switch', loops('here: while (true) { switch (n) { case 1: break here; } }')],
  ['a loop whose body is not closed yet', 'while (true) { if ('],
  ['loops side by side', loops('for (const x of xs) {} for (const y of xs) {}')],
  ['a loop in a function in a loop', loops('for (const x of xs) { xs.map(() => { for (const y of xs) {} }); }')],
  ['nothing', ''],
])('leaves %s alone', (_what, code) => {
  expect(detect(code)).toEqual([]);
});

test('a way out of an outer loop counts for the loops inside it', () => {
  expect(detect(loops('out: for (const x of xs) { while (true) { continue out; } }'))).toEqual(['nested-loop']);
  expect(detect(loops('out: while (true) { while (true) { break out; } }'))).toEqual(['nested-loop']);
});

test('each thing is named once', () => {
  expect(detect('let a: any; let b: any; [a].sort(); [b].sort();')).toEqual(['any', 'sort-no-comparator']);
});

test('no half-typed code causes an error', () => {
  const code = loops('here: while (true) { for (const x of xs) { if (x as any) break here; [`${x}`].sort(); } }');
  for (let end = 0; end <= code.length; end++) expect(() => detect(code.slice(0, end))).not.toThrow();
  for (const open of ['(', '{', '[', '<', '`${', 'while(true){']) expect(() => detect(open.repeat(3000))).not.toThrow();
});

test('very long code is skipped', () => {
  expect(detect('let a: any;' + ' '.repeat(50_000))).toEqual([]);
});
