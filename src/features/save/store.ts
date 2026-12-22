'use client';

import { useSyncExternalStore } from 'react';
import { EMPTY_SAVE, keepKnown, MAX_SAVE_BYTES, readSave, type SaveV1 } from '@/domain/save';

// The only file that touches localStorage. It can be missing, full or blocked, so every use is wrapped.
const KEY = 'isles-of-n';
const BACKUP = 'isles-of-n-backup';
// Apart from the backup, so an import cannot replace the only copy of a damaged save.
const DAMAGED = 'isles-of-n-damaged';

interface State {
  save: SaveV1;
  /** False when the browser is not storing progress. The game goes on from memory. */
  kept: boolean;
  /** True once a stored save could not be read, until a file or another tab replaces it, or the page closes. */
  damaged: boolean;
}

const FIRST: State = { save: EMPTY_SAVE, kept: true, damaged: false };
let state: State | undefined;
const listeners = new Set<() => void>();

function load(): State {
  try {
    const text = localStorage.getItem(KEY);
    const save = text === null ? EMPTY_SAVE : readSave(text);
    return { save: save ?? EMPTY_SAVE, kept: true, damaged: !save };
  } catch {
    return { ...(state ?? FIRST), kept: false };
  }
}

/** Throws if it cannot be stored, or could not be read back. */
function write(save: SaveV1) {
  const text = JSON.stringify(save);
  if (new Blob([text]).size > MAX_SAVE_BYTES || !readSave(text)) throw new Error('This save would be unreadable');
  localStorage.setItem(KEY, text);
}

function show(next: State) {
  state = next;
  for (const listener of listeners) listener();
}

export const current = () => (state ??= load());

export function updateSave(change: (save: SaveV1) => SaveV1) {
  // Another tab may have saved since. What is only in memory must not be replaced by what is stored.
  const { save: before, damaged } = current().kept ? load() : current();
  const save = { ...change(before), updatedAt: new Date().toISOString() };
  let kept = true;
  try {
    const old = localStorage.getItem(KEY);
    if (old !== null && !readSave(old)) localStorage.setItem(DAMAGED, old);
    write(save);
  } catch {
    kept = false;
  }
  // The stored save is readable again by now, but this player still has to know.
  show({ save, kept, damaged: damaged || current().damaged });
}

/** Replaces everything, after copying what was there. False if that failed: then nothing has changed. */
export function replaceSave(save: SaveV1): boolean {
  try {
    const old = localStorage.getItem(KEY);
    if (old !== null) localStorage.setItem(readSave(old) ? BACKUP : DAMAGED, old);
    write(save);
  } catch {
    return false;
  }
  show({ save, kept: true, damaged: false });
  return true;
}

/** Reads a file the player picked, without changing anything. */
export async function openFile(file: File, stepIds: readonly string[]): Promise<SaveV1 | 'tooBig' | 'unreadable'> {
  if (file.size > MAX_SAVE_BYTES) return 'tooBig';
  const save = readSave(await file.text().catch(() => ''));
  return save ? keepKnown(save, stepIds) : 'unreadable';
}

// Another tab saved. A key of null means the player cleared everything.
if (typeof window !== 'undefined') {
  addEventListener('storage', ({ key }) => {
    if ((key === KEY || key === null) && state?.kept) show(load());
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** An empty save while the page is being built, so the saved one appears a moment after the page. */
export const useSave = () => useSyncExternalStore(subscribe, current, () => FIRST);
