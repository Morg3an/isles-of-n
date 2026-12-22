// The messages in docs/security.md. Runner has its own types because it must not import content.
export type Json = null | boolean | number | string | readonly Json[] | { readonly [key: string]: Json };

export const LIMITS = { code: 50_000, result: 10_000, logs: 100, logLine: 1_000, ms: 1_000 };

export interface Run {
  type: 'run';
  runId: string;
  js: string;
  entry: string;
  argsList: readonly (readonly Json[])[];
}

/** `json` is for showing and comparing. It is not valid JSON for `undefined`, `NaN` or a result that was cut. */
export type Outcome = { kind: 'returned'; json: string } | { kind: 'threw'; message: string } | { kind: 'timed-out' };

export interface Result {
  outcome: Outcome;
  logs: readonly string[];
}

export type FromFrame =
  | { type: 'ready' }
  | ({ type: 'result'; runId: string; index: number } & Result)
  | { type: 'finished'; runId: string };

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

// The worker cuts text and adds a short label, so allow a little over the limit.
const isText = (value: unknown, limit: number) => typeof value === 'string' && value.length <= limit + 20;

function isOutcome(value: unknown): value is Outcome {
  if (!isRecord(value)) return false;
  if (value.kind === 'returned') return isText(value.json, LIMITS.result);
  if (value.kind === 'threw') return isText(value.message, LIMITS.result);
  return value.kind === 'timed-out';
}

export function isFromFrame(value: unknown): value is FromFrame {
  if (!isRecord(value)) return false;
  if (value.type === 'ready') return true;
  if (typeof value.runId !== 'string') return false;
  if (value.type === 'finished') return true;
  return (
    value.type === 'result' &&
    Number.isInteger(value.index) &&
    isOutcome(value.outcome) &&
    Array.isArray(value.logs) &&
    value.logs.length <= LIMITS.logs + 1 &&
    value.logs.every((line) => isText(line, LIMITS.logLine))
  );
}
