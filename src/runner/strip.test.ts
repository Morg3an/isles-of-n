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
