import { expect, test } from 'vitest';
import { pageHeaders } from './security-headers';

test('only the development server allows eval', () => {
  expect(JSON.stringify(pageHeaders(true))).toContain('unsafe-eval');
  expect(JSON.stringify(pageHeaders(false))).not.toContain('unsafe-eval');
});
