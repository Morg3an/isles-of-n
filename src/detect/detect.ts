import { parser } from '@lezer/javascript';
import { any } from './rules/any';
import { nestedLoop } from './rules/nested-loop';
import type { Rule } from './rules/rule';
import { sortNoComparator } from './rules/sort-no-comparator';
import { whileTrue } from './rules/while-true';

const RULES = {
  any,
  'while-true': whileTrue,
  'sort-no-comparator': sortNoComparator,
  'nested-loop': nestedLoop,
} satisfies Record<string, Rule>;
export type Detection = keyof typeof RULES;

const LONGEST = 50_000;
const typescript = parser.configure({ dialect: 'ts' });

/** What Genny could remark on. Reads the code and never runs it. */
export function detect(code: string): Detection[] {
  const found = new Set<string>();
  if (code.length < LONGEST) {
    typescript.parse(code).iterate({
      enter: ({ node }) => {
        for (const [name, rule] of Object.entries(RULES)) if (!found.has(name) && rule(node, code)) found.add(name);
      },
    });
  }
  return (Object.keys(RULES) as Detection[]).filter((name) => found.has(name));
}
