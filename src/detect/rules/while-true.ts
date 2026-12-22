import { LOOPS, type Node, type Rule } from './rule';

const JUMPS = ['BreakStatement', 'ContinueStatement', 'ReturnStatement', 'ThrowStatement', 'YieldExpression'];
const FUNCTIONS = ['FunctionDeclaration', 'FunctionExpression', 'ArrowFunction', 'MethodDeclaration', 'Property', 'ClassBody'];

export const whileTrue: Rule = (loop, code) => {
  if (loop.name !== 'WhileStatement') return false;
  const condition = loop.getChild('ParenthesizedExpression');
  if (!condition || code.slice(condition.from, condition.to).replace(/[\s()]/g, '') !== 'true') return false;

  const part = loop.cursor();
  // An error in unfinished code can sit right at the end of the loop, with no width.
  while (part.next() && part.from <= loop.to) {
    if (part.type.isError || (JUMPS.includes(part.name) && leaves(part.node, loop, code))) return false;
  }
  return true;
};

/** Does this get out of the loop? A `yield` counts, because the loop pauses there. */
function leaves(jump: Node, loop: Node, code: string): boolean {
  const labelOf = (node: Node | null) => {
    const label = node?.getChild('Label');
    return label && code.slice(label.from, label.to);
  };
  const label = labelOf(jump);
  const isContinue = jump.name === 'ContinueStatement';
  if (isContinue && !label) return false;

  for (let at = jump; !comesAfterJump(at); ) {
    const { parent } = at;
    if (!parent || FUNCTIONS.includes(parent.name)) return false;
    // `continue here` on this loop's own label goes round again.
    if (parent.from === loop.from && parent.name === loop.name) return !isContinue || labelOf(loop.parent) !== label;
    // An inner loop, `switch` or label takes the jump.
    if (label ? parent.name === 'LabeledStatement' && labelOf(parent) === label : jump.name === 'BreakStatement' && [...LOOPS, 'SwitchStatement'].includes(parent.name)) return false;
    at = parent;
  }
  return false;
}

/** Code after a `continue` or `break` in the same block never runs. */
function comesAfterJump(node: Node): boolean {
  if (!['Block', 'SwitchBody'].includes(node.parent?.name ?? '')) return false;
  let before = node.prevSibling;
  while (before && !['CaseLabel', 'DefaultLabel', ...JUMPS].includes(before.name)) before = before.prevSibling;
  return JUMPS.includes(before?.name ?? '');
}
