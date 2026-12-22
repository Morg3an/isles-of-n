import { expect, test } from 'vitest';
import { stripTypes } from './strip';

test('removes types and keeps the lines', () => {
  const stripped = stripTypes('interface A { b: number }\nfunction f(a: A): number {\n  return a.b!;\n}');
  expect(stripped).toEqual({ js: expect.stringMatching(/^\s*\nfunction f\(a\) \{\n {2}return a\.b;\n\}$/) });
});

test.each([
  ['function f( {', 1, 'Unexpected token'],
  ['const a = 1;\nconst s = "abc', 2, 'Unterminated string constant'],
])('%j says where and why', (code, line, message) => {
  expect(stripTypes(code)).toEqual({ line, message: expect.stringMatching(new RegExp(`^${message}[^()]*$`)) });
});

test.each([
  ['export function f(): number { return 1; }', 'function f() { return 1; }'],
  ['export default async function f() {}', 'async function f() {}'],
  ['const a = 1;\nexport const b: number = 2;', 'const a = 1;\nconst b = 2;'],
  ['export abstract class A {}', 'class A {}'],
  ['const exported = 1;', 'const exported = 1;'],
])('%j runs without its export', (code, js) => {
  const stripped = stripTypes(code);
  expect('js' in stripped && stripped.js.replace(/ +/g, ' ').trim()).toBe(js);
});

test('an exported enum still works', () => {
  expect(stripTypes('export enum Way { Up, Down }')).toEqual({ js: expect.not.stringContaining('export') });
});
