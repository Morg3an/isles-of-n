import path from 'node:path';
import type { Rule } from 'eslint';

const REACT = /^(react|react-dom|next)(\/|$)/;

// "Must not import" from AGENTS.md, plus the one-way order in docs/architecture.md.
const FORBIDDEN: Record<string, readonly string[]> = {
  features: ['app'],
  ui: ['app', 'features'],
  runner: ['app', 'features', 'ui', 'detect', 'content', 'react'],
  detect: ['app', 'features', 'ui', 'runner', 'react'],
  domain: ['app', 'features', 'ui', 'runner', 'detect', 'react'],
};

/** Path from the repo root without `src/`: "features/map/card.tsx", "content/types". */
function locate(root: string, absolute: string): string[] {
  const parts = path.relative(root, absolute).split(path.sep);
  return parts[0] === 'src' ? parts.slice(1) : parts;
}

function problem(root: string, file: string, specifier: string): string | undefined {
  const [layer = '', feature] = locate(root, file);
  const target = specifier.startsWith('@/')
    ? path.join(root, 'src', specifier.slice(2))
    : specifier.startsWith('.')
      ? path.resolve(path.dirname(file), specifier)
      : undefined;
  const [toLayer = '', toFeature, ...inside] = target ? locate(root, target) : [];

  if (layer === 'content' && toLayer !== 'content') return 'content may import only from content';
  if (!target) {
    return REACT.test(specifier) && FORBIDDEN[layer]?.includes('react')
      ? `${layer} must not import React`
      : undefined;
  }
  if (FORBIDDEN[layer]?.includes(toLayer)) return `${layer} must not import ${toLayer}`;
  if (layer === 'features' && toLayer === 'features' && toFeature !== feature && inside.length > 0) {
    return `import features/${toFeature} itself, not its internals`;
  }
  return undefined;
}

/** The string being imported, or undefined for `export const x` and computed imports. */
function specifierOf(node: object): string | undefined {
  // new URL('./worker.ts', import.meta.url) is how a worker's file is named.
  const source: unknown = 'source' in node ? node.source : 'arguments' in node && Array.isArray(node.arguments) ? node.arguments[0] : undefined;
  if (typeof source !== 'object' || source === null) return undefined;
  if ('value' in source && typeof source.value === 'string') return source.value;
  // import(`../runner/host`): backticks with nothing to fill in are a plain string.
  const { quasis } = source as Partial<Extract<Rule.Node, { type: 'TemplateLiteral' }>>;
  return quasis?.length === 1 ? (quasis[0]?.value.cooked ?? undefined) : undefined;
}

export const importBoundaries: Rule.RuleModule = {
  meta: {
    type: 'problem',
    schema: [],
    messages: { boundary: '{{why}}. See "Where things go" in AGENTS.md.' },
  },
  create(context) {
    const check = (node: Rule.Node) => {
      const specifier = specifierOf(node);
      const why = specifier && problem(context.cwd, context.filename, specifier);
      if (why) context.report({ node, messageId: 'boundary', data: { why } });
    };
    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
      ImportExpression: check,
      TSImportType: check,
      'NewExpression[callee.name="URL"][arguments.1.type="MemberExpression"]': check,
    };
  },
};
