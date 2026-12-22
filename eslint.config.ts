import nextVitals from 'eslint-config-next/core-web-vitals';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';
import { importBoundaries } from './lint/import-boundaries';

const noHtml = 'Untrusted text must never become HTML. See rule 5 in AGENTS.md.';

export default defineConfig(
  globalIgnores(['.next/', '_reference/', 'next-env.d.ts', 'playwright-report/', 'test-results/']),
  nextVitals,
  // Strict bans `any`, `@ts-ignore` and non-null `!`.
  tseslint.configs.strict,
  {
    plugins: { isles: { rules: { 'import-boundaries': importBoundaries } } },
    rules: {
      'isles/import-boundaries': 'error',
      'no-restricted-syntax': [
        'error',
        { selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']", message: noHtml },
        { selector: "Property[key.name='dangerouslySetInnerHTML']", message: noHtml },
        { selector: 'MemberExpression[property.name=/^(innerHTML|outerHTML|insertAdjacentHTML)$/]', message: noHtml },
      ],
    },
  },
);
