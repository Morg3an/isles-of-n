import type { Rule } from './rule';

/** Cannot tell numbers from words, where a plain `sort()` is right. That needs types, not only a tree. */
export const sortNoComparator: Rule = (node, code) => {
  if (node.name !== 'CallExpression') return false;
  const name = node.getChild('MemberExpression')?.getChild('PropertyName');
  const brackets = node.getChild('ArgList');
  if (!name || !brackets || code.slice(name.from, name.to) !== 'sort') return false;
  const parts = [];
  for (let part = brackets.firstChild; part; part = part.nextSibling) if (!part.name.endsWith('Comment')) parts.push(part.name);
  // While it is being typed, the closing bracket is missing.
  return parts.join('') === '()';
};
