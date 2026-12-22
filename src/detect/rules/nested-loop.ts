import { LOOPS, type Rule } from './rule';

/** Only a loop that is a statement of the outer one. Behind an `if` or in a function, the count is less clear. */
export const nestedLoop: Rule = (node) => {
  if (!LOOPS.includes(node.name)) return false;
  let outer = node.parent;
  while (outer && ['Block', 'LabeledStatement'].includes(outer.name)) outer = outer.parent;
  return LOOPS.includes(outer?.name ?? '');
};
