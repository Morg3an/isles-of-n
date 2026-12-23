import { isDeepStrictEqual } from 'node:util';
import ts from 'typescript';
import type { Island, Lesson, Step, TestCase } from '../content/types';
import { ROUNDS, type Round } from '../src/features/lesson/visuals/rounds';
import type { Outcome } from '../src/runner/protocol';
import { runInNode } from './run-in-node';

type CodeStep = Extract<Step, { kind: 'fix' | 'build' }>;
type OrderStep = Extract<Step, { kind: 'order' }>;
type OutputStep = Extract<Step, { mode: 'output' }>;
type TraceStep = Extract<Step, { mode: 'trace' }>;
type Report = (problem: string) => void;
/** Code to compile. `where` is its lesson and step. */
interface Program { where: string; what: 'solution' | 'starter' | 'unfinished starter' | 'example'; code: string }

const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const lessonFile = (island: Island, lesson: Lesson) => `content/en/${island.id}/${lesson.id}.lesson.ts`;

/** Every check in docs/content-guide.md. `files` are the lesson files on disk. No problems means an empty list. */
export function checkContent(islands: readonly Island[], files: readonly string[]): string[] {
  const problems: string[] = [];
  const programs: Program[] = [];
  const known = islands.flatMap((island) => island.lessons.map((lesson) => lessonFile(island, lesson)));

  for (const file of files) if (!known.includes(file)) problems.push(`${file}: no island lists this lesson, or its id is not its file name`);
  for (const file of known) if (!files.includes(file)) problems.push(`${file}: this file does not exist. A lesson's file is named after its id`);
  checkIds('content/en/islands.ts', islands, problems);

  for (const island of islands) {
    const islandFile = `content/en/${island.id}/island.ts`;
    checkIds(islandFile, island.lessons, problems);
    for (const { title, url, checkedOn } of island.links) {
      if (!isDate(checkedOn)) problems.push(`${islandFile}: link "${title}": checkedOn must be a real date such as 2026-12-22`);
      if (!url.startsWith('https://')) problems.push(`${islandFile}: link "${title}": url must start with https://`);
    }
    for (const lesson of island.lessons) {
      const file = lessonFile(island, lesson);
      checkIds(file, lesson.steps, problems);
      if (lesson.steps.length === 0) problems.push(`${file}: has no steps`);
      if (lesson.review.status === 'reviewed' && !isDate(lesson.review.reviewedOn ?? '')) {
        problems.push(`${file}: a reviewed lesson needs a real reviewedOn date such as 2026-12-22`);
      }
      for (const step of lesson.steps) {
        const where = `${file}: step "${step.id}"`;
        const report: Report = (problem) => problems.push(`${where}: ${problem}`);
        const compile = (what: Program['what'], code: string) => programs.push({ where, what, code });
        checkHints(step, report);
        if (step.kind === 'fix' || step.kind === 'build') {
          checkCode(step, report);
          compile('solution', step.solution);
          compile(step.kind === 'fix' ? 'starter' : 'unfinished starter', step.starter);
        } else if (step.kind === 'order') {
          checkOrder(step, report);
          compile('solution', step.lines.join('\n'));
        } else if (step.kind === 'estimate') {
          if (!step.why[step.answer]?.trim()) report(`the answer ${step.answer} has no "why"`);
          if (Object.values(step.why).filter((why) => why.trim()).length !== 4) report('needs four options, each with a "why"');
          compile('example', step.code);
        } else if (step.kind === 'predict' && step.mode === 'output') {
          checkOutput(step, report);
          compile('example', step.code);
        } else if (step.kind === 'predict' && step.mode === 'trace') {
          checkTrace(step, report);
        } else if (step.kind === 'explain') {
          if (!step.model.trim()) report('needs a model answer');
          if (step.points.length < 2 || step.points.length > 4 || step.points.some((point) => !point.trim())) report('needs 2 to 4 points, none of them blank');
        }
      }
    }
  }
  return [...problems, ...checkPrograms(programs)];
}

function checkIds(file: string, items: readonly { id: string }[], problems: string[]) {
  const seen = new Set<string>();
  for (const { id } of items) {
    if (!ID.test(id)) problems.push(`${file}: id "${id}" must be lower case with hyphens`);
    if (seen.has(id)) problems.push(`${file}: id "${id}" is used twice`);
    seen.add(id);
  }
}

function isDate(text: string): boolean {
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().startsWith(text) && text.length === 10;
}

const squash = (text: string) => text.replace(/\s/g, '');

/** The pieces of text that would give the step away. */
function answers(step: Step): string[] {
  switch (step.kind) {
    case 'fix':
    case 'build': {
      const given = step.starter.split('\n').map(squash);
      return step.solution.split('\n').filter((line) => !given.includes(squash(line)));
    }
    case 'order':
      return [step.lines.join('\n')];
    case 'estimate':
      return [step.answer];
    case 'explain':
      return [step.model];
    case 'predict':
      return step.mode === 'output' ? step.options.filter((option) => option.correct).map((option) => option.text) : [];
    case 'learn':
      return [];
  }
}

function checkHints(step: Step, report: Report) {
  if (step.hints.length < 2 || step.hints.length > 3) report(`needs 2 or 3 hints, but has ${step.hints.length}`);
  // Pieces under 4 characters, such as "}" or "3", turn up in honest hints.
  const secrets = answers(step).map(squash).filter((text) => text.length >= 4);
  step.hints.forEach((hint, i) => {
    if (secrets.some((secret) => squash(hint).includes(secret))) report(`hint ${i + 1} contains the solution`);
  });
}

const describe = (outcome: Outcome) =>
  outcome.kind === 'returned' ? `gave ${outcome.json}` : outcome.kind === 'threw' ? `failed with "${outcome.message}"` : 'never finished';

function passes(outcome: Outcome, expected: TestCase['expected']): boolean {
  if (outcome.kind !== 'returned') return false;
  try {
    return isDeepStrictEqual(JSON.parse(outcome.json), expected);
  } catch {
    return false; // `undefined`, `NaN` or a result that was cut
  }
}

/** One line for each test that fails. */
function failures(code: string, entry: string, tests: readonly TestCase[]): string[] {
  return tests.flatMap(({ args, expected }) => {
    const { outcome } = runInNode(code, entry, args);
    if (passes(outcome, expected)) return [];
    const call = `${entry}(${args.map((arg) => JSON.stringify(arg)).join(', ')})`;
    return [`${call} ${describe(outcome)}, expected ${JSON.stringify(expected)}`];
  });
}

function checkCode({ kind, entry, starter, solution, tests }: CodeStep, report: Report) {
  if (tests.length === 0) return report('has no tests');
  for (const failure of failures(solution, entry, tests)) report(`the solution is wrong: ${failure}`);
  const failed = failures(starter, entry, tests).length;
  if (failed === 0) report('the starter passes every test, so there is nothing to do');
  if (kind === 'fix' && failed === tests.length) report('the starter fails every test. At least one must pass');
}

/**
 * What goes wrong when one program runs every test, twice over. A variable moved above the function
 * keeps its value between calls, so a single call would let that mistake through.
 */
function orderFailure(code: string, entry: string, tests: readonly TestCase[]): string | undefined {
  const callAll = `((...calls) => [...calls, ...calls].map((args) => ${entry}(...JSON.parse(JSON.stringify(args)))))`;
  const expected = [...tests, ...tests].map((one) => one.expected);
  const { outcome } = runInNode(code, callAll, tests.map((one) => one.args));
  return passes(outcome, expected) ? undefined : `calling ${entry} with every test, twice, ${describe(outcome)}, expected ${JSON.stringify(expected)}`;
}

function checkOrder({ entry, lines, tests, alsoCorrect = [], extra = [] }: OrderStep, report: Report) {
  if (lines.length < 5 || lines.length > 9) report(`needs 5 to 9 lines, but has ${lines.length}`);
  if (tests.length === 0) return report('has no tests');
  for (const line of extra) {
    if (lines.map(squash).includes(squash(line))) report(`the extra line "${line.trim()}" is also a real line`);
    else if (lines.some((_, i) => !orderFailure(lines.with(i, line).join('\n'), entry, tests))) report(`the extra line "${line.trim()}" also works in place of a real line`);
  }
  checkWidth('extra line', extra, report);
  const orders = [lines.map((_, i) => i), ...alsoCorrect];
  const program = (order: readonly number[]) => order.map((i) => lines[i]).join('\n');
  // Compared as text, because swapping two equal lines changes nothing.
  const listed = new Set(orders.map(program));

  for (const order of orders) {
    const name = `order [${order.join(', ')}]`;
    if (!isDeepStrictEqual(order.toSorted((a, b) => a - b), orders[0])) {
      report(`${name} must use every line number from 0 to ${lines.length - 1} once`);
      continue;
    }
    const failure = orderFailure(program(order), entry, tests);
    if (failure) report(`${name} is wrong: ${failure}`);
    for (let i = 0; i + 1 < order.length; i++) {
      const swapped = order.toSpliced(i, 2, ...order.slice(i, i + 2).reverse());
      if (listed.has(program(swapped)) || orderFailure(program(swapped), entry, tests)) continue;
      report(`order [${swapped.join(', ')}] also works. Add it to alsoCorrect, or change the lines`);
    }
  }
}

function checkOutput({ code, options }: OutputStep, report: Report) {
  if (options.length !== 4) report(`needs four options, but has ${options.length}`);
  const correct = options.filter((option) => option.correct);
  if (correct.length !== 1) report(`needs exactly one correct option, but has ${correct.length}`);
  if (new Set(options.map((option) => option.text.trim())).size < options.length) report('two options have the same text');
  const reasons = options.map((option) => option.why.trim());
  if (reasons.includes('') || new Set(reasons).size < reasons.length) report('every option needs its own "why"');

  const { outcome, logs } = runInNode(code, '(() => null)', []);
  if (outcome.kind !== 'returned') return report(`the code ${describe(outcome)}`);
  const printed = logs.join('\n');
  for (const { text } of correct) if (text !== printed) report(`the correct option says "${text}", but the code prints "${printed}"`);
}

function checkTrace({ visual, input, fields, rounds }: TraceStep, report: Report) {
  if (rounds < 3 || rounds > 5) report(`needs 3 to 5 rounds, but has ${rounds}`);
  if (fields.length === 0) report('has no fields to fill in');
  let all: readonly Round[];
  try {
    all = ROUNDS[visual](input);
  } catch {
    return report('the visual cannot read this input');
  }
  if (rounds > all.length) report(`asks for ${rounds} rounds, but the search ends after ${all.length}`);
  for (const field of fields) if (all.some((round) => !Object.hasOwn(round.answers, field))) report(`the visual has no field "${field}"`);
}

/** Longer lines do not fit a phone. */
function checkWidth(what: string, lines: readonly string[], report: Report) {
  for (const line of lines) if (line.length > 60) report(`the ${what} has a line over 60 characters: "${line.trim()}"`);
}

// The language has no console of its own. These are the methods the runner replaces.
const CONSOLE = "declare var console: Record<'log' | 'info' | 'warn' | 'error' | 'debug', (...values: unknown[]) => void>;";

/** Compiles every program in strict mode, all at once because loading the library types is the slow part. */
function checkPrograms(programs: readonly Program[]): string[] {
  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    target: ts.ScriptTarget.ES2023,
    lib: ['lib.es2023.d.ts'],
    types: [],
    // Each program on its own, so two of them can use the same function name.
    moduleDetection: ts.ModuleDetectionKind.Force,
  };
  const texts = new Map([['/console.d.ts', CONSOLE], ...programs.map(({ code }, i) => [`/${i}.ts`, code] as const)]);
  const host = ts.createCompilerHost(options);
  const { getSourceFile, fileExists } = host;
  // `target` also carries the module setting above, so it must be passed on.
  host.getSourceFile = (name, target, ...rest) => {
    const text = texts.get(name);
    return text === undefined ? getSourceFile(name, target, ...rest) : ts.createSourceFile(name, text, target, true);
  };
  host.fileExists = (name) => texts.has(name) || fileExists(name);
  const compiled = ts.createProgram([...texts.keys()], options, host);

  const problems: string[] = [];
  programs.forEach(({ where, what, code }, i) => {
    const report: Report = (problem) => problems.push(`${where}: ${problem}`);
    checkWidth(what, code.split('\n'), report);
    const source = compiled.getSourceFile(`/${i}.ts`);
    if (!source) return;
    // An empty function to fill in has type errors on purpose, but it must still be readable.
    const types = what === 'unfinished starter' ? [] : compiled.getSemanticDiagnostics(source);
    for (const { start = 0, messageText } of [...compiled.getSyntacticDiagnostics(source), ...types]) {
      const line = source.getLineAndCharacterOfPosition(start).line + 1;
      report(`the ${what} does not compile, line ${line}: ${ts.flattenDiagnosticMessageText(messageText, ' ')}`);
    }
    const usesAny = (node: ts.Node): boolean => node.kind === ts.SyntaxKind.AnyKeyword || (ts.forEachChild(node, usesAny) ?? false);
    if (what === 'solution' && usesAny(source)) report('the solution uses "any"');
  });
  return problems;
}
