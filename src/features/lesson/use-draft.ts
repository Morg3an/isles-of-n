import type * as z from 'zod/mini';
import { keepDraft, readDraft } from '@/domain/save';
import { updateSave, useSave } from '@/features/save';

/** Like `useState`, but kept in the save, so half-done work is still there tomorrow. */
export function useDraft<Value>(id: string, shape: z.ZodMiniType<Value>, empty: Value) {
  const value = readDraft(useSave().save, id, shape) ?? empty;
  return [value, (next: Value) => updateSave((save) => keepDraft(save, id, JSON.stringify(next)))] as const;
}
