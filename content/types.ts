// The shape agreed in docs/content-guide.md. Changing it needs an entry in docs/decisions.md.
export type Growth = 'O(1)' | 'O(log n)' | 'O(n)' | 'O(n log n)' | 'O(n²)';
export type Json = null | boolean | number | string | readonly Json[] | { readonly [key: string]: Json };

/** The visuals a step can name. Each has a trace function, which task 009 adds. */
export type VisualId = 'binary-search';

/** Every state the visual goes through, as plain values. It also supplies the answers for `trace` steps. */
export type Trace = (input: Json) => readonly { readonly [field: string]: Json }[];

export interface Review {
  status: 'draft' | 'reviewed';
  reviewedOn?: string; // ISO date. Set by Morgan only.
}

export interface TestCase { args: readonly Json[]; expected: Json; note?: string }
export interface Option { text: string; correct?: true; why: string }

interface StepBase { id: string; hints: readonly string[] }

export type Step =
  | (StepBase & { kind: 'learn'; visual: VisualId; intro: string })
  | (StepBase & { kind: 'estimate'; code: string; answer: Growth; why: Partial<Record<Growth, string>> })
  | (StepBase & { kind: 'predict'; mode: 'output'; code: string; options: readonly Option[] })
  | (StepBase & { kind: 'predict'; mode: 'trace'; visual: VisualId; input: Json; fields: readonly string[]; rounds: number })
  | (StepBase & {
      kind: 'order';
      prompt: string;
      lines: readonly string[];
      entry: string;
      tests: readonly TestCase[];
      alsoCorrect?: readonly (readonly number[])[];
      extra?: readonly string[];
    })
  | (StepBase & { kind: 'explain'; question: string; model: string; points: readonly string[] })
  | (StepBase & { kind: 'fix' | 'build'; prompt: string; entry: string; starter: string; solution: string; tests: readonly TestCase[] });

export interface Lesson { id: string; title: string; minutes: number; steps: readonly Step[]; review: Review }

/** Outside study material. The rules are under "The Library" in docs/learning-design.md. */
export interface Link {
  title: string;
  site: string;
  url: string;
  kind: 'article' | 'practice';
  level: 'beginner' | 'intermediate';
  why: string;
  checkedOn: string; // ISO date
}

export interface Island { id: string; name: string; lessons: readonly Lesson[]; links: readonly Link[] }
