import type { Rule } from './rule';

export const any: Rule = (node, code) => node.name === 'TypeName' && code.slice(node.from, node.to) === 'any';
