import { transform } from 'sucrase';

export type Stripped = { js: string } | { line: number; message: string };

// The runner loads a plain script, where `export` is an error. Pasted TypeScript often has it.
// shortcut: also matches inside a multi-line string, use Sucrase's tokens if a lesson needs one.
const EXPORT = /^([ \t]*)export\s+(?:default\s+)?(?=(?:async\s+function|function|class|const|let|var)\b)/gm;

/** Removes the types and any `export`, and keeps every line where it was. It does not check the types. */
export function stripTypes(code: string): Stripped {
  try {
    const { code: js } = transform(code, { transforms: ['typescript'], disableESTransforms: true });
    return { js: js.replace(EXPORT, '$1') };
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    const { loc } = error as { loc?: { line: number } };
    if (!loc) throw error;
    // Sucrase ends its message with "(line:column)". The line is given separately.
    return { line: loc.line, message: error.message.replace(/ \(\d+:\d+\)$/, '') };
  }
}
