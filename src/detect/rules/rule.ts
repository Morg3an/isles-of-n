import type { parser } from '@lezer/javascript';

export type Node = ReturnType<typeof parser.parse>['topNode'];

/** Is this one part of the code the thing this rule looks for? Called for every part. */
export type Rule = (node: Node, code: string) => boolean;

export const LOOPS = ['ForStatement', 'WhileStatement', 'DoStatement'];
