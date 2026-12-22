import type { Detection } from './detect';

const PAUSE = 600;

/** Names each thing in the code when it first appears, and again only if it goes away and comes back. */
export function watchCode(onFound: (name: Detection) => void) {
  let worker: Worker | undefined;
  let timer: ReturnType<typeof setTimeout>;
  let latest = 0;
  let before: readonly Detection[] = [];

  // Loaded on first use. If that fails no answer ever comes, so Genny stays quiet and nothing else changes.
  function start() {
    const started = new Worker(new URL('./worker.ts', import.meta.url));
    started.onmessage = ({ data }: MessageEvent<{ id: number; found: Detection[] }>) => {
      if (data.id !== latest) return;
      const fresh = data.found.filter((name) => !before.includes(name));
      before = data.found;
      fresh.forEach(onFound);
    };
    return started;
  }

  return {
    changed(code: string) {
      const id = ++latest;
      clearTimeout(timer);
      timer = setTimeout(() => (worker ??= start()).postMessage({ id, code }), PAUSE);
    },
    stop() {
      latest++;
      clearTimeout(timer);
      worker?.terminate();
    },
  };
}
