import nextVitals from 'eslint-config-next/core-web-vitals';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';
import { importBoundaries } from './lint/import-boundaries';

const noHtml = 'Untrusted text must never become HTML. See rule 5 in AGENTS.md.';
const noText = 'Visible text lives in messages/en.ts, so it can be translated.';
const htmlSinks = '/^(innerHTML|outerHTML|insertAdjacentHTML|setHTMLUnsafe|createContextualFragment|srcdoc)$/';

export default defineConfig(
  globalIgnores(['.next/', '_reference/', 'next-env.d.ts', 'playwright-report/', 'test-results/']),
  nextVitals,
  // Strict bans `any`, `@ts-ignore` and non-null `!`.
  tseslint.configs.strict,
  {
    // A comment in the code cannot switch a rule off. Real exceptions go in this file.
    linterOptions: { noInlineConfig: true },
    plugins: { isles: { rules: { 'import-boundaries': importBoundaries } } },
    rules: {
      'isles/import-boundaries': 'error',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-restricted-syntax': [
        'error',
        { selector: "JSXAttribute[name.name=/^(dangerouslySetInnerHTML|srcDoc)$/]", message: noHtml },
        { selector: "Property[key.name='dangerouslySetInnerHTML']", message: noHtml },
        { selector: "Property[key.value='dangerouslySetInnerHTML']", message: noHtml },
        { selector: `MemberExpression[property.name=${htmlSinks}]`, message: noHtml },
        { selector: `MemberExpression[property.value=${htmlSinks}]`, message: noHtml },
        { selector: "MemberExpression[object.name='document'][property.name=/^write(ln)?$/]", message: noHtml },
        { selector: "MemberExpression[object.property.name='document'][property.name=/^write(ln)?$/]", message: noHtml },
        // The name in messages['site'] is not text, and alt='' rightly means "skip this picture".
        { selector: 'JSXAttribute[name.name=/^(aria-label|alt|title|placeholder)$/] :matches(Literal[value=/./]:not(MemberExpression > Literal), TemplateLiteral)', message: noText },
        // jsx-no-literals misses {open ? 'Yes' : 'No'} and {open && 'Yes'}.
        { selector: ':matches(JSXElement, JSXFragment) > JSXExpressionContainer > :matches(ConditionalExpression, LogicalExpression) > :matches(Literal[value=/./], TemplateLiteral)', message: noText },
      ],
    },
  },
  {
    files: ['src/**'],
    // Players never see the development pages.
    ignores: ['src/app/dev/**'],
    rules: { 'react/jsx-no-literals': ['error', { noStrings: true, ignoreProps: true }] },
  },
  {
    files: ['src/domain/**'],
    rules: { 'no-restricted-globals': ['error', 'window', 'document', 'localStorage', 'sessionStorage', 'navigator'] },
  },
  {
    files: ['**/*.{js,jsx,mjs,cjs}'],
    rules: {
      'no-restricted-syntax': ['error', { selector: 'Program', message: 'All source is TypeScript. See rule 2 in AGENTS.md.' }],
    },
  },
);
