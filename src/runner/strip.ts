import { transform } from 'sucrase';

export type Stripped = { js: string } | { line: number; message: string };

/** Removes the types and keeps every line where it was. It does not check the types. */
export function stripTypes(code: string): Stripped {
  try {
    return { js: transform(code, { transforms: ['typescript'], disableESTransforms: true }).code };
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    const { loc } = error as { loc?: { line: number } };
    if (!loc) throw error;
    // Sucrase ends its message with "(line:column)". The line is given separately.
    return { line: loc.line, message: error.message.replace(/ \(\d+:\d+\)$/, '') };
  }
}
